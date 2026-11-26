from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from typing import List
from datetime import datetime
import asyncio
from app.database import get_db
from app.models.accident import Accident, AccidentStatus
from app.models.user import User, UserType
from app.schemas.accident import (
    AccidentCreate, AccidentResponse, AccidentUpdate,
    AccidentAccept, AccidentListResponse, HospitalDestination
)
from app.utils.dependencies import get_current_user
from app.services.location_service import calculate_distance, calculate_eta
from app.services.alert_cascade_service import (
    start_alert_cascade, stop_alert_cascade, get_alerted_user_ids
)
from app.websocket.manager import manager
from app.services.tamil_nadu_location_service import enrich_accident_location_by_id


router = APIRouter(prefix="/accidents", tags=["Accidents"])


@router.post("", response_model=AccidentResponse, status_code=status.HTTP_201_CREATED)
async def report_accident(
    accident_data: AccidentCreate,
    db: AsyncSession = Depends(get_db)
):
    """
    Report a new accident (called by roadside detection device).
    This starts the expanding-radius alert cascade.
    """
    # Create accident record
    accident = Accident(
        location_lat=accident_data.location_lat,
        location_lng=accident_data.location_lng,
        location_address=accident_data.location_address,
        severity=accident_data.severity,
        description=accident_data.description,
        device_id=accident_data.device_id,
        status=AccidentStatus.PENDING
    )
    
    db.add(accident)
    await db.commit()
    await db.refresh(accident)
    asyncio.create_task(enrich_accident_location_by_id(accident.id))
    
    # Start the expanding-radius cascade as a background task
    start_alert_cascade(accident.id, accident.location_lat, accident.location_lng)
    
    return accident


@router.get("", response_model=AccidentListResponse)
async def get_accidents(
    status: AccidentStatus = None,
    limit: int = 20,
    offset: int = 0,
    db: AsyncSession = Depends(get_db)
):
    """Get list of accidents with optional status filter."""
    query = select(Accident).order_by(desc(Accident.reported_at))
    
    if status:
        query = query.where(Accident.status == status)
    
    query = query.limit(limit).offset(offset)
    result = await db.execute(query)
    accidents = result.scalars().all()
    
    # Get total count
    count_query = select(Accident)
    if status:
        count_query = count_query.where(Accident.status == status)
    count_result = await db.execute(count_query)
    total = len(count_result.scalars().all())
    
    return AccidentListResponse(
        accidents=[AccidentResponse.model_validate(a) for a in accidents],
        total=total
    )


@router.get("/active", response_model=List[AccidentResponse])
async def get_active_accidents(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get active (pending/alerted) accidents for current user."""
    result = await db.execute(
        select(Accident)
        .where(Accident.status.in_([AccidentStatus.PENDING, AccidentStatus.ALERTED]))
        .order_by(desc(Accident.reported_at))
    )
    return result.scalars().all()


@router.get("/my-history", response_model=List[AccidentResponse])
async def get_my_accident_history(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get accidents accepted by current user."""
    result = await db.execute(
        select(Accident)
        .where(Accident.accepted_by_user_id == current_user.id)
        .order_by(desc(Accident.reported_at))
    )
    return result.scalars().all()


@router.get("/{accident_id}", response_model=AccidentResponse)
async def get_accident(
    accident_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Get a specific accident by ID."""
    result = await db.execute(
        select(Accident).where(Accident.id == accident_id)
    )
    accident = result.scalar_one_or_none()
    
    if not accident:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Accident not found"
        )
    
    return accident


@router.post("/{accident_id}/accept", response_model=AccidentResponse)
async def accept_accident(
    accident_id: int,
    accept_data: AccidentAccept,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Accept an accident alert.
    
    Nearest-wins logic:
    - If no one has accepted yet → accept normally
    - If someone farther has already accepted → reassign to this nearer driver,
      notify the previous responder
    - If someone nearer has already accepted → reject this acceptance
    """
    result = await db.execute(
        select(Accident).where(Accident.id == accident_id)
    )
    accident = result.scalar_one_or_none()
    
    if not accident:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Accident not found"
        )
    
    if accident.status in [AccidentStatus.COMPLETED, AccidentStatus.CANCELLED]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Accident has already been completed or cancelled"
        )
    
    # Calculate this driver's distance
    new_distance = calculate_distance(
        accept_data.user_lat, accept_data.user_lng,
        accident.location_lat, accident.location_lng
    )
    new_eta = calculate_eta(new_distance)
    
    # --- Nearest-wins logic ---
    if accident.status == AccidentStatus.ACCEPTED and accident.accepted_by_user_id:
        # Someone already accepted. Is the new driver nearer?
        if accident.accepted_distance_km is not None and new_distance >= accident.accepted_distance_km:
            # New driver is farther or same distance — reject
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="A closer responder has already accepted this accident"
            )
        
        # New driver is nearer — reassign!
        previous_user_id = accident.accepted_by_user_id
        
        # Notify the previous responder that they've been replaced
        reassign_msg = {
            "type": "ACCIDENT_REASSIGNED",
            "accident_id": accident.id,
            "message": "A closer responder has been assigned. Sorry for the inconvenience.",
        }
        await manager.send_personal_message(reassign_msg, previous_user_id)
    
    # Assign this driver
    accident.status = AccidentStatus.ACCEPTED
    accident.accepted_by_user_id = current_user.id
    accident.accepted_at = datetime.utcnow()
    accident.distance_km = round(new_distance, 2)
    accident.eta_minutes = new_eta
    accident.accepted_distance_km = round(new_distance, 2)
    
    await db.commit()
    await db.refresh(accident)
    
    # Stop the cascade since someone accepted
    stop_alert_cascade(accident_id)
    
    # Notify all other alerted drivers that this accident is taken
    alerted_ids = get_alerted_user_ids(accident_id)
    notify_message = {
        "type": "ACCIDENT_ACCEPTED",
        "accident_id": accident.id,
        "accepted_by": current_user.name,
        "eta_minutes": new_eta
    }
    # Send to all alerted users except the one who accepted
    other_users = [uid for uid in alerted_ids if uid != current_user.id]
    await manager.send_to_users(notify_message, other_users)
    
    # Also broadcast to all connected users of same type
    await manager.broadcast_to_type(notify_message, current_user.user_type.value)
    
    return accident


@router.post("/{accident_id}/reject")
async def reject_accident(
    accident_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Reject an accident alert (user chose not to respond)."""
    # Just acknowledge the rejection - the alert remains active for others
    # The cascade continues to alert more drivers
    return {"message": "Alert rejected", "accident_id": accident_id}


@router.post("/{accident_id}/complete", response_model=AccidentResponse)
async def complete_accident(
    accident_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Mark an accident as completed."""
    result = await db.execute(
        select(Accident).where(Accident.id == accident_id)
    )
    accident = result.scalar_one_or_none()
    
    if not accident:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Accident not found"
        )
    
    if accident.accepted_by_user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only complete accidents you have accepted"
        )

    if current_user.user_type == UserType.AMBULANCE_DRIVER and not accident.picked_up_at:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mark the person as picked up before completing the response"
        )
    
    accident.status = AccidentStatus.COMPLETED
    accident.completed_at = datetime.utcnow()
    
    # Ensure cascade is stopped
    stop_alert_cascade(accident_id)
    
    await db.commit()
    await db.refresh(accident)
    
    return accident


@router.post("/{accident_id}/pickup", response_model=AccidentResponse)
async def pickup_person(
    accident_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Mark the person as picked up by the ambulance assigned to the accident."""
    if current_user.user_type != UserType.AMBULANCE_DRIVER:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only ambulance drivers can mark pickup")

    result = await db.execute(select(Accident).where(Accident.id == accident_id))
    accident = result.scalar_one_or_none()
    if not accident:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Accident not found")
    if accident.accepted_by_user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You are not assigned to this accident")
    if accident.status == AccidentStatus.COMPLETED:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Accident is already completed")

    accident.status = AccidentStatus.IN_PROGRESS
    accident.picked_up_at = accident.picked_up_at or datetime.utcnow()
    await db.commit()
    await db.refresh(accident)
    return accident


@router.post("/{accident_id}/transport", response_model=AccidentResponse)
async def set_transport_destination(
    accident_id: int,
    destination: HospitalDestination,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Store the nearest hospital selected for the picked-up person."""
    if current_user.user_type != UserType.AMBULANCE_DRIVER:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only ambulance drivers can transport patients")

    result = await db.execute(select(Accident).where(Accident.id == accident_id))
    accident = result.scalar_one_or_none()
    if not accident:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Accident not found")
    if accident.accepted_by_user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You are not assigned to this accident")
    if not accident.picked_up_at:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Mark the person as picked up first")

    accident.hospital_name = destination.name
    accident.hospital_address = destination.address
    accident.hospital_lat = destination.location_lat
    accident.hospital_lng = destination.location_lng
    accident.transported_at = datetime.utcnow()
    await db.commit()
    await db.refresh(accident)
    return accident
