"""
Alert Cascade Service
=====================
Manages the expanding-radius, sequential, nearest-first alert cascade.

Flow:
1. Alert the nearest ambulance driver within 500m
2. Every 10 seconds, alert the next nearest available driver
3. When ambulance drivers in current radius are exhausted, expand radius + start volunteer alerts
4. If someone accepts, they're tentatively assigned
5. If a NEARER driver accepts later, reassign and notify the farther one
6. After 30 minutes with no acceptance, auto-cancel
"""

import asyncio
import logging
from datetime import datetime, timedelta
from typing import Dict, Set, Optional, List, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import async_session_maker
from app.models.accident import Accident, AccidentStatus
from app.models.user import User, UserType
from app.services.location_service import (
    find_all_users_sorted_by_distance,
    calculate_distance
)
from app.websocket.manager import manager
from app.config import settings

logger = logging.getLogger(__name__)


# Global registry of running cascade tasks
_active_cascades: Dict[int, asyncio.Task] = {}

# Track which users have been alerted per accident (to avoid re-alerting)
_alerted_users: Dict[int, Set[int]] = {}


def _build_alert_message(accident: Accident, is_volunteer: bool = False) -> dict:
    """Build the WebSocket alert message for a driver."""
    return {
        "type": "NEW_ACCIDENT_FALLBACK" if is_volunteer else "NEW_ACCIDENT",
        "accident": {
            "id": accident.id,
            "location_lat": accident.location_lat,
            "location_lng": accident.location_lng,
            "location_address": accident.location_address,
            "severity": accident.severity.value,
            "description": accident.description,
            "reported_at": accident.reported_at.isoformat() if accident.reported_at else None,
        },
        "message": "No ambulance drivers available. Your help is needed!" if is_volunteer else None,
    }


async def _alert_single_user(accident_id: int, user: User, distance: float, is_volunteer: bool, accident: Accident):
    """Send an alert to a single user via WebSocket."""
    alert_msg = _build_alert_message(accident, is_volunteer)
    alert_msg["accident"]["your_distance_km"] = round(distance, 2)
    
    sent = await manager.send_personal_message(alert_msg, user.id)
    if sent:
        user_type_label = "volunteer" if is_volunteer else "ambulance"
        logger.info(
            f"[Cascade {accident_id}] Alerted {user_type_label} driver {user.id} "
            f"({user.name}) at {distance:.2f}km"
        )
    return sent


async def _run_cascade(accident_id: int, lat: float, lng: float):
    """
    The main cascade loop. Runs as an asyncio background task.
    
    Strategy:
    - Maintain two expanding radius tiers: ambulance and volunteer
    - Build a sorted queue of drivers (ambulance first, then volunteers)
    - Alert one driver every ALERT_INTERVAL_SECONDS
    - When current radius queue is exhausted, expand radius and find more
    - Track accepted state for nearest-wins logic
    """
    alerted_ids: Set[int] = set()
    _alerted_users[accident_id] = alerted_ids
    
    ambulance_radius = settings.AMBULANCE_INITIAL_RADIUS_KM
    volunteer_radius = 0.0  # Volunteers don't start immediately
    wave = 0
    start_time = datetime.utcnow()
    max_duration = timedelta(minutes=settings.CASCADE_MAX_DURATION_MINUTES)
    
    # Queue of (user, distance, is_volunteer) to alert next
    alert_queue: List[Tuple[User, float, bool]] = []
    
    # Track whether we've started volunteer alerts
    volunteer_started = False
    
    try:
        while True:
            # Check timeout
            elapsed = datetime.utcnow() - start_time
            if elapsed >= max_duration:
                logger.info(f"[Cascade {accident_id}] Expired after {settings.CASCADE_MAX_DURATION_MINUTES} minutes")
                await _expire_accident(accident_id)
                break
            
            # Check if accident was accepted (externally)
            async with async_session_maker() as db:
                result = await db.execute(
                    select(Accident).where(Accident.id == accident_id)
                )
                accident = result.scalar_one_or_none()
                
                if not accident:
                    logger.warning(f"[Cascade {accident_id}] Accident not found, stopping")
                    break
                
                if accident.status in [AccidentStatus.ACCEPTED, AccidentStatus.COMPLETED, AccidentStatus.CANCELLED]:
                    logger.info(f"[Cascade {accident_id}] Status is {accident.status.value}, stopping cascade")
                    break
            
            # If queue is empty, expand radius and find more drivers
            if not alert_queue:
                wave += 1
                logger.info(
                    f"[Cascade {accident_id}] Wave {wave}: "
                    f"ambulance_radius={ambulance_radius}km, volunteer_radius={volunteer_radius}km"
                )
                
                async with async_session_maker() as db:
                    # Find ambulance drivers in current radius
                    ambulance_drivers = await find_all_users_sorted_by_distance(
                        db, lat, lng,
                        UserType.AMBULANCE_DRIVER,
                        ambulance_radius,
                        exclude_user_ids=alerted_ids
                    )
                    
                    for user, dist in ambulance_drivers:
                        alert_queue.append((user, dist, False))
                    
                    # Find volunteer drivers if we've started volunteer alerts
                    if volunteer_started and volunteer_radius > 0:
                        volunteer_drivers = await find_all_users_sorted_by_distance(
                            db, lat, lng,
                            UserType.VOLUNTEER_DRIVER,
                            volunteer_radius,
                            exclude_user_ids=alerted_ids
                        )
                        
                        for user, dist in volunteer_drivers:
                            alert_queue.append((user, dist, True))
                    
                    # Sort combined queue by distance
                    alert_queue.sort(key=lambda x: x[1])
                    
                    # Update accident tracking
                    result = await db.execute(
                        select(Accident).where(Accident.id == accident_id)
                    )
                    accident = result.scalar_one_or_none()
                    if accident:
                        accident.current_ambulance_radius = ambulance_radius
                        accident.current_volunteer_radius = volunteer_radius
                        accident.cascade_wave = wave
                        await db.commit()
                
                # If still no drivers found, expand radius and try again
                if not alert_queue:
                    # Start volunteer alerts if ambulance radius exhausted first time
                    if not volunteer_started:
                        volunteer_started = True
                        volunteer_radius = settings.VOLUNTEER_INITIAL_RADIUS_KM
                        logger.info(f"[Cascade {accident_id}] No ambulance drivers found, starting volunteer alerts")
                    else:
                        # Expand both radii
                        volunteer_radius += settings.RADIUS_INCREMENT_KM
                    
                    ambulance_radius += settings.RADIUS_INCREMENT_KM
                    
                    # Wait before trying again with expanded radius
                    await asyncio.sleep(settings.ALERT_INTERVAL_SECONDS)
                    continue
            
            # Alert the next driver in queue
            if alert_queue:
                user, distance, is_volunteer = alert_queue.pop(0)
                alerted_ids.add(user.id)
                
                async with async_session_maker() as db:
                    result = await db.execute(
                        select(Accident).where(Accident.id == accident_id)
                    )
                    accident = result.scalar_one_or_none()
                    
                    if accident and accident.status not in [AccidentStatus.ACCEPTED, AccidentStatus.COMPLETED, AccidentStatus.CANCELLED]:
                        await _alert_single_user(accident_id, user, distance, is_volunteer, accident)
                        
                        # Update alert counts
                        if is_volunteer:
                            accident.volunteer_alert_sent = (accident.volunteer_alert_sent or 0) + 1
                            accident.is_fallback_active = 1
                        else:
                            accident.ambulance_alert_sent = (accident.ambulance_alert_sent or 0) + 1
                        
                        # Set status to ALERTED if still PENDING
                        if accident.status == AccidentStatus.PENDING:
                            accident.status = AccidentStatus.ALERTED
                            accident.alerted_at = datetime.utcnow()
                        
                        await db.commit()
                    else:
                        break
                
                # If queue is now empty after this alert, expand for next wave
                if not alert_queue:
                    if not volunteer_started:
                        volunteer_started = True
                        volunteer_radius = settings.VOLUNTEER_INITIAL_RADIUS_KM
                    else:
                        volunteer_radius += settings.RADIUS_INCREMENT_KM
                    
                    ambulance_radius += settings.RADIUS_INCREMENT_KM
            
            # Wait before alerting next driver
            await asyncio.sleep(settings.ALERT_INTERVAL_SECONDS)
    
    except asyncio.CancelledError:
        logger.info(f"[Cascade {accident_id}] Cascade cancelled (accident accepted)")
    except Exception as e:
        logger.error(f"[Cascade {accident_id}] Error in cascade: {e}", exc_info=True)
    finally:
        # Cleanup
        _active_cascades.pop(accident_id, None)
        _alerted_users.pop(accident_id, None)
        logger.info(f"[Cascade {accident_id}] Cascade ended. Total alerted: {len(alerted_ids)}")


async def _expire_accident(accident_id: int):
    """Mark accident as cancelled after timeout and notify all alerted users."""
    async with async_session_maker() as db:
        result = await db.execute(
            select(Accident).where(Accident.id == accident_id)
        )
        accident = result.scalar_one_or_none()
        
        if accident and accident.status not in [AccidentStatus.ACCEPTED, AccidentStatus.COMPLETED]:
            accident.status = AccidentStatus.CANCELLED
            await db.commit()
            
            # Notify all alerted users that the request expired
            alerted_ids = _alerted_users.get(accident_id, set())
            expire_msg = {
                "type": "ACCIDENT_EXPIRED",
                "accident_id": accident_id,
                "message": "This accident request has expired after 30 minutes with no response."
            }
            await manager.send_to_users(expire_msg, list(alerted_ids))
            logger.info(f"[Cascade {accident_id}] Accident expired, notified {len(alerted_ids)} users")


def start_alert_cascade(accident_id: int, lat: float, lng: float):
    """
    Start the alert cascade as a background task.
    Call this when a new accident is reported.
    """
    # Cancel existing cascade for this accident if any
    stop_alert_cascade(accident_id)
    
    task = asyncio.create_task(_run_cascade(accident_id, lat, lng))
    _active_cascades[accident_id] = task
    logger.info(f"[Cascade {accident_id}] Started alert cascade at ({lat}, {lng})")


def stop_alert_cascade(accident_id: int):
    """
    Stop a running cascade. Call this when an accident is accepted.
    """
    task = _active_cascades.pop(accident_id, None)
    if task and not task.done():
        task.cancel()
        logger.info(f"[Cascade {accident_id}] Cascade stopped")


def get_alerted_user_ids(accident_id: int) -> Set[int]:
    """Get the set of user IDs that have been alerted for a given accident."""
    return _alerted_users.get(accident_id, set())


def is_cascade_running(accident_id: int) -> bool:
    """Check if a cascade is currently running for an accident."""
    task = _active_cascades.get(accident_id)
    return task is not None and not task.done()
