from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from typing import List
from datetime import datetime
from app.database import get_db
from app.models.accident import Accident, AccidentStatus
from app.models.user import User, UserType
from app.schemas.accident import (
    AccidentCreate, AccidentResponse, AccidentUpdate,
    AccidentAccept, AccidentListResponse
)
from app.utils.dependencies import get_current_user
from app.services.location_service import (
    find_nearby_ambulance_drivers, find_nearby_volunteer_drivers,
    calculate_distance, calculate_eta
)
from app.websocket.manager import manager


router = APIRouter(prefix="/accidents", tags=["Accidents"])


@router.post("", response_model=AccidentResponse, status_code=status.HTTP_201_CREATED)
async def report_accident(
    accident_data: AccidentCreate,
    db: AsyncSession = Depends(get_db)
):
    """
    Report a new accident (called by roadside detection device).
    This endpoint triggers the alert cascade to nearby drivers.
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
    
    # Find nearby ambulance drivers first
    nearby_ambulance = await find_nearby_ambulance_drivers(
        db, accident.location_lat, accident.location_lng
    )
    
    if nearby_ambulance:
        # Send alerts to ambulance drivers
        alert_message = {
            "type": "NEW_ACCIDENT",
            "accident": {
                "id": accident.id,
                "location_lat": accident.location_lat,
                "location_lng": accident.location_lng,
                "location_address": accident.location_address,
                "severity": accident.severity.value,
                "description": accident.description,
                "reported_at": accident.reported_at.isoformat() if accident.reported_at else None
            }
        }
        
        user_ids = [user.id for user, _ in nearby_ambulance]
        sent_count = await manager.send_to_users(alert_message, user_ids)
        
        accident.status = AccidentStatus.ALERTED
        accident.alerted_at = datetime.utcnow()
        accident.ambulance_alert_sent = sent_count
    else:
        # No ambulance drivers nearby, fallback to volunteers
        nearby_volunteers = await find_nearby_volunteer_drivers(
            db, accident.location_lat, accident.location_lng
        )
        
        if nearby_volunteers:
            alert_message = {
                "type": "NEW_ACCIDENT_FALLBACK",
                "accident": {
                    "id": accident.id,
                    "location_lat": accident.location_lat,
                    "location_lng": accident.location_lng,
                    "location_address": accident.location_address,
                    "severity": accident.severity.value,
                    "description": accident.description,
                    "reported_at": accident.reported_at.isoformat() if accident.reported_at else None
                },
                "message": "No ambulance drivers available. Your help is needed!"
            }
            
            user_ids = [user.id for user, _ in nearby_volunteers]
            sent_count = await manager.send_to_users(alert_message, user_ids)
            
            accident.status = AccidentStatus.ALERTED
            accident.alerted_at = datetime.utcnow()
            accident.volunteer_alert_sent = sent_count
            accident.is_fallback_active = 1
    
    await db.commit()
    await db.refresh(accident)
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
    """Accept an accident alert."""
    result = await db.execute(
        select(Accident).where(Accident.id == accident_id)
    )
    accident = result.scalar_one_or_none()
    
    if not accident:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Accident not found"
        )
    
    if accident.status not in [AccidentStatus.PENDING, AccidentStatus.ALERTED]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Accident has already been accepted or completed"
        )
    
    # Calculate distance and ETA
    distance = calculate_distance(
        accept_data.user_lat, accept_data.user_lng,
        accident.location_lat, accident.location_lng
    )
    eta = calculate_eta(distance)
    
    # Update accident
    accident.status = AccidentStatus.ACCEPTED
    accident.accepted_by_user_id = current_user.id
    accident.accepted_at = datetime.utcnow()
    accident.distance_km = round(distance, 2)
    accident.eta_minutes = eta
    
    await db.commit()
    await db.refresh(accident)
    
    # Notify other drivers that this accident is taken
    notify_message = {
        "type": "ACCIDENT_ACCEPTED",
        "accident_id": accident.id,
        "accepted_by": current_user.name,
        "eta_minutes": eta
    }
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
    
    accident.status = AccidentStatus.COMPLETED
    accident.completed_at = datetime.utcnow()
    
    await db.commit()
    await db.refresh(accident)
    
    return accident
