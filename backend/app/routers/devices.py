from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from typing import List, Optional
from datetime import datetime
import asyncio
from app.database import get_db
from app.models.device import Device
from app.models.esp_alert import ESPAlert
from app.models.accident import Accident, AccidentStatus, AccidentSeverity
from app.models.user import User
from app.schemas.device import (
    DeviceRegister, DeviceResponse,
    ESPAlertCreate, ESPAlertResponse
)
from app.services.location_service import (
    calculate_distance, calculate_eta,
    find_nearby_ambulance_drivers, find_nearby_volunteer_drivers
)
from app.websocket.manager import manager
from app.utils.security import decode_access_token
from app.services.tamil_nadu_location_service import enrich_accident_location_by_id


router = APIRouter(prefix="/api", tags=["Devices & ESP"])

# ─── In-memory latest location (updated by mobile app) ───
latest_location = {"lat": None, "lng": None, "updated_at": None}


# ================= DEVICE ENDPOINTS =================

@router.post("/devices/register", response_model=DeviceResponse)
async def register_device(
    data: DeviceRegister,
    db: AsyncSession = Depends(get_db)
):
    """ESP8266 registers itself on boot."""
    # Check if device already registered
    result = await db.execute(
        select(Device).where(Device.device_id == data.device_id)
    )
    device = result.scalar_one_or_none()

    if device:
        # Update existing device
        device.is_online = True
        device.last_seen = datetime.utcnow()
        if data.name:
            device.name = data.name
    else:
        # Register new device
        device = Device(
            device_id=data.device_id,
            device_type=data.device_type,
            name=data.name,
            is_online=True,
            last_seen=datetime.utcnow()
        )
        db.add(device)

    await db.commit()
    await db.refresh(device)
    print(f"Device registered: {device.device_id} ({device.device_type})")
    return device


@router.post("/devices/{device_id}/heartbeat")
async def device_heartbeat(
    device_id: str,
    db: AsyncSession = Depends(get_db)
):
    """ESP sends heartbeat to stay online."""
    result = await db.execute(
        select(Device).where(Device.device_id == device_id)
    )
    device = result.scalar_one_or_none()

    if not device:
        raise HTTPException(status_code=404, detail="Device not found")

    device.is_online = True
    device.last_seen = datetime.utcnow()
    await db.commit()
    return {"status": "ok", "device_id": device_id}


@router.get("/devices", response_model=List[DeviceResponse])
async def list_devices(db: AsyncSession = Depends(get_db)):
    """List all registered ESP devices."""
    result = await db.execute(select(Device).order_by(desc(Device.last_seen)))
    return result.scalars().all()


# ================= ESP ALERT ENDPOINTS =================

@router.post("/esp/alert", response_model=ESPAlertResponse)
async def trigger_esp_alert(
    data: ESPAlertCreate,
    db: AsyncSession = Depends(get_db)
):
    """
    ML detection script calls this when an accident is detected.
    Creates an alert for ESP to pick up, and also creates an accident record.
    Sends WebSocket alerts to NEAREST ambulance drivers first, then volunteers.
    """
    # Get latest GPS location from mobile.
    # Use explicit `is not None` (not `or`) so that 0.0 is never treated as falsy.
    lat = data.location_lat if data.location_lat is not None else latest_location.get("lat")
    lng = data.location_lng if data.location_lng is not None else latest_location.get("lng")

    # A real GPS position is required for routing and district analytics.
    if lat is None or lng is None:
        raise HTTPException(status_code=422, detail="Current GPS location is required")

    # Reject (0.0, 0.0) — this is the GPS default when no fix is available,
    # not a real location (it's in the Gulf of Guinea, off West Africa).
    if lat == 0.0 and lng == 0.0:
        raise HTTPException(
            status_code=422,
            detail="Invalid GPS coordinates (0, 0). Ensure the mobile app has a real GPS fix before alerting."
        )

    accident_id = None

    # Create accident record
    accident = Accident(
        location_lat=lat,
        location_lng=lng,
        severity=AccidentSeverity.HIGH if (data.ml_confidence or 0) > 0.85 else AccidentSeverity.MEDIUM,
        description=f"ML detected accident (confidence: {data.ml_confidence:.1%})" if data.ml_confidence else "ML detected accident",
        device_id="ml_detector",
        detection_source="ml_camera",
        ml_confidence=data.ml_confidence,
        status=AccidentStatus.PENDING
    )
    db.add(accident)
    await db.commit()
    await db.refresh(accident)
    asyncio.create_task(enrich_accident_location_by_id(accident.id))
    accident_id = accident.id

    # Build alert message
    alert_message = {
        "type": "NEW_ACCIDENT",
        "accident": {
            "id": accident.id,
            "location_lat": lat,
            "location_lng": lng,
            "severity": accident.severity.value,
            "description": accident.description,
            "reported_at": accident.reported_at.isoformat() if accident.reported_at else None
        }
    }

    # Find NEAREST ambulance drivers (within search radius)
    nearby_ambulance = await find_nearby_ambulance_drivers(db, lat, lng)
    sent_count = 0

    if nearby_ambulance:
        user_ids = [user.id for user, dist in nearby_ambulance]
        sent_count = await manager.send_to_users(alert_message, user_ids)
        print(f"  📍 Alert sent to {sent_count}/{len(nearby_ambulance)} nearby ambulance drivers")
        for user, dist in nearby_ambulance:
            print(f"     → {user.name} ({dist:.1f} km away)")
    
    if sent_count == 0:
        # Fallback: find nearby volunteer drivers
        nearby_volunteers = await find_nearby_volunteer_drivers(db, lat, lng)
        if nearby_volunteers:
            alert_message["type"] = "NEW_ACCIDENT_FALLBACK"
            alert_message["message"] = "No ambulance drivers available. Your help is needed!"
            user_ids = [user.id for user, dist in nearby_volunteers]
            sent_count = await manager.send_to_users(alert_message, user_ids)
            print(f"  📍 Alert sent to {sent_count}/{len(nearby_volunteers)} nearby volunteer drivers")
        
        if sent_count == 0:
            # Last resort: broadcast to ALL connected ambulance/volunteer drivers
            print(f"  ⚠️ No nearby drivers found, broadcasting to all connected drivers")
            sent_count = await manager.broadcast_to_type(alert_message, "ambulance_driver")
            sent_count += await manager.broadcast_to_type(alert_message, "volunteer_driver")
            print(f"  📡 Broadcast sent to {sent_count} connected drivers")

    # Update accident status
    accident.status = AccidentStatus.ALERTED
    accident.alerted_at = datetime.utcnow()

    # Create ESP alert (DISABLED as per request)
    # esp_alert = ESPAlert(
    #     accident_id=accident_id,
    #     severity=data.severity,
    #     message=data.message or "Accident detected by ML model",
    #     ml_confidence=data.ml_confidence,
    #     is_acknowledged=False
    # )
    # db.add(esp_alert)
    # await db.commit()
    # await db.refresh(esp_alert)

    print(f"Accident processed (ESP disabled): accident_id={accident_id}, confidence={data.ml_confidence}")
    return {
        "id": 0,
        "accident_id": accident_id,
        "severity": data.severity,
        "message": "ESP Disabled",
        "ml_confidence": data.ml_confidence,
        "is_acknowledged": True,
        "created_at": datetime.utcnow()
    }


@router.get("/esp/pending", response_model=List[ESPAlertResponse])
async def get_pending_alerts(db: AsyncSession = Depends(get_db)):
    """
    ESP8266 polls this endpoint every 2 seconds.
    Returns unacknowledged alerts.
    """
    result = await db.execute(
        select(ESPAlert)
        .where(ESPAlert.is_acknowledged == False)
        .order_by(desc(ESPAlert.created_at))
        .limit(5)
    )
    return result.scalars().all()


@router.post("/esp/ack/{alert_id}")
async def acknowledge_alert(
    alert_id: int,
    db: AsyncSession = Depends(get_db)
):
    """ESP8266 acknowledges it received and acted on the alert."""
    result = await db.execute(
        select(ESPAlert).where(ESPAlert.id == alert_id)
    )
    alert = result.scalar_one_or_none()

    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")

    alert.is_acknowledged = True
    alert.acknowledged_at = datetime.utcnow()
    await db.commit()

    print(f"ESP Alert {alert_id} acknowledged")
    return {"status": "acknowledged", "alert_id": alert_id}


# ================= LOCATION ENDPOINTS =================

@router.post("/location/update")
async def update_location(
    lat: float,
    lng: float,
    token: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
):
    """
    Mobile app sends GPS coordinates periodically.
    - Stored in-memory for the ML script to read.
    - If auth token is provided, also saves to the user's DB record
      so find_nearby_ambulance_drivers() can locate them.
    """
    # Always update in-memory location (for ML detector)
    latest_location["lat"] = lat
    latest_location["lng"] = lng
    latest_location["updated_at"] = datetime.utcnow().isoformat()

    # If token provided, also save to user's DB record
    user_id = None
    if token:
        payload = decode_access_token(token)
        if payload and payload.get("user_id"):
            user_id = payload["user_id"]
            result = await db.execute(
                select(User).where(User.id == user_id)
            )
            user = result.scalar_one_or_none()
            if user:
                user.location_lat = lat
                user.location_lng = lng
                user.last_location_update = datetime.utcnow()
                await db.commit()

    return {"status": "ok", "lat": lat, "lng": lng, "user_id": user_id}


@router.get("/location/latest")
async def get_latest_location():
    """ML script reads the latest GPS location from mobile."""
    if latest_location["lat"] is None:
        raise HTTPException(status_code=404, detail="No location data available yet")
    return latest_location
