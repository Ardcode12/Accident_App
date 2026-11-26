"""
Admin Dashboard API Router
Government analytics endpoints for the Accident Response System.
"""
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc, and_, cast, Date
from sqlalchemy.orm import joinedload
from typing import List, Optional
from datetime import datetime, timedelta, date
from jose import jwt, JWTError

from app.database import get_db
from app.models.accident import Accident, AccidentSeverity, AccidentStatus
from app.models.user import User, UserType
from app.config import settings
from app.services.tamil_nadu_location_service import TAMIL_NADU_DISTRICTS

router = APIRouter(prefix="/api/admin", tags=["Admin"])
security = HTTPBearer()

ADMIN_SECRET_KEY = settings.SECRET_KEY + "_admin"
ADMIN_ALGORITHM = "HS256"


# ──────────────────────────────────────────
# Admin Auth
# ──────────────────────────────────────────

def create_admin_token() -> str:
    expire = datetime.utcnow() + timedelta(hours=12)
    payload = {"sub": "admin", "exp": expire, "type": "admin"}
    return jwt.encode(payload, ADMIN_SECRET_KEY, algorithm=ADMIN_ALGORITHM)


def verify_admin_token(credentials: HTTPAuthorizationCredentials = Depends(security)) -> str:
    token = credentials.credentials
    try:
        payload = jwt.decode(token, ADMIN_SECRET_KEY, algorithms=[ADMIN_ALGORITHM])
        if payload.get("type") != "admin":
            raise HTTPException(status_code=403, detail="Not an admin token")
        return payload["sub"]
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired admin token",
            headers={"WWW-Authenticate": "Bearer"},
        )


@router.post("/login")
async def admin_login(body: dict):
    """Admin login with password. Returns JWT token."""
    password = body.get("password", "")
    if password != settings.ADMIN_PASSWORD:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid admin password",
        )
    token = create_admin_token()
    return {"access_token": token, "token_type": "bearer"}


# ──────────────────────────────────────────
# Analytics — Overview
# ──────────────────────────────────────────

@router.get("/analytics/overview")
async def get_overview(
    db: AsyncSession = Depends(get_db),
    _: str = Depends(verify_admin_token),
):
    """High-level KPI statistics."""
    # Total accidents
    total_result = await db.execute(select(func.count(Accident.id)))
    total_accidents = total_result.scalar() or 0

    # By severity
    sev_result = await db.execute(
        select(Accident.severity, func.count(Accident.id))
        .group_by(Accident.severity)
    )
    severity_breakdown = {row[0]: row[1] for row in sev_result.all()}

    # By status
    status_result = await db.execute(
        select(Accident.status, func.count(Accident.id))
        .group_by(Accident.status)
    )
    status_breakdown = {row[0]: row[1] for row in status_result.all()}

    # Patients recovered (completed accidents)
    recovered = status_breakdown.get(AccidentStatus.COMPLETED, 0)

    # Active now (pending + alerted + accepted + in_progress)
    active_statuses = [
        AccidentStatus.PENDING, AccidentStatus.ALERTED,
        AccidentStatus.ACCEPTED, AccidentStatus.IN_PROGRESS
    ]
    active = sum(status_breakdown.get(s, 0) for s in active_statuses)

    # Total drivers
    driver_result = await db.execute(select(func.count(User.id)))
    total_drivers = driver_result.scalar() or 0

    # Active drivers (available)
    active_driver_result = await db.execute(
        select(func.count(User.id)).where(User.is_available == True)
    )
    active_drivers = active_driver_result.scalar() or 0

    # Ambulance vs volunteer counts
    ambu_result = await db.execute(
        select(func.count(User.id)).where(User.user_type == UserType.AMBULANCE_DRIVER)
    )
    volunteer_result = await db.execute(
        select(func.count(User.id)).where(User.user_type == UserType.VOLUNTEER_DRIVER)
    )
    ambulance_drivers = ambu_result.scalar() or 0
    volunteer_drivers = volunteer_result.scalar() or 0

    # Avg response time (accepted_at - reported_at) for completed accidents in minutes
    completed_result = await db.execute(
        select(Accident).where(
            and_(
                Accident.status == AccidentStatus.COMPLETED,
                Accident.accepted_at.isnot(None),
                Accident.reported_at.isnot(None),
            )
        )
    )
    completed_accidents = completed_result.scalars().all()
    avg_response_time = None
    if completed_accidents:
        diffs = [
            (a.accepted_at - a.reported_at).total_seconds() / 60
            for a in completed_accidents
            if a.accepted_at and a.reported_at
        ]
        avg_response_time = round(sum(diffs) / len(diffs), 1) if diffs else None

    # Hospitals used
    hosp_result = await db.execute(
        select(Accident.hospital_name, func.count(Accident.id))
        .where(Accident.hospital_name.isnot(None))
        .group_by(Accident.hospital_name)
        .order_by(desc(func.count(Accident.id)))
        .limit(5)
    )
    top_hospitals = [{"name": r[0], "count": r[1]} for r in hosp_result.all()]

    return {
        "total_accidents": total_accidents,
        "active_accidents": active,
        "recovered_patients": recovered,
        "total_drivers": total_drivers,
        "active_drivers": active_drivers,
        "ambulance_drivers": ambulance_drivers,
        "volunteer_drivers": volunteer_drivers,
        "avg_response_time_minutes": avg_response_time,
        "severity_breakdown": severity_breakdown,
        "status_breakdown": status_breakdown,
        "top_hospitals": top_hospitals,
    }


# ──────────────────────────────────────────
# Analytics — Regions
# ──────────────────────────────────────────

@router.get("/analytics/regions")
async def get_regions_analytics(
    db: AsyncSession = Depends(get_db),
    _: str = Depends(verify_admin_token),
):
    """Canonical analytics for all 38 Tamil Nadu districts."""
    district_rows = await db.execute(
        select(
            Accident.district_code,
            Accident.severity,
            Accident.status,
            func.count(Accident.id),
        )
        .where(Accident.district_code.isnot(None))
        .group_by(Accident.district_code, Accident.severity, Accident.status)
    )
    district_map = {
        code: {
            "district_code": code, "region": name, "district_name_ta": name_ta,
            "total": 0, "completed": 0,
            "severity": {"low": 0, "medium": 0, "high": 0, "critical": 0},
        }
        for code, name, name_ta in TAMIL_NADU_DISTRICTS
    }
    for code, severity, acc_status, count in district_rows.all():
        if code not in district_map:
            continue
        district_map[code]["total"] += count
        if acc_status == AccidentStatus.COMPLETED:
            district_map[code]["completed"] += count
        sev_key = severity.value if severity else "medium"
        district_map[code]["severity"][sev_key] += count

    unresolved_result = await db.execute(
        select(func.count(Accident.id)).where(Accident.district_code.is_(None))
    )
    unresolved = unresolved_result.scalar() or 0

    result_list = []
    for data in sorted(district_map.values(), key=lambda item: (-item["total"], item["region"])):
        total = data["total"]
        completed = data["completed"]
        result_list.append({
            "district_code": data["district_code"],
            "region": data["region"],
            "district_name_ta": data["district_name_ta"],
            "total_accidents": total,
            "completed": completed,
            "active": total - completed,
            "recovery_rate": round(completed / total * 100, 1) if total > 0 else 0,
            "severity": data["severity"],
        })

    return {"regions": result_list, "districts": result_list, "unresolved_locations": unresolved}


# ──────────────────────────────────────────
# Analytics — Trends
# ──────────────────────────────────────────

@router.get("/analytics/trends")
async def get_trends(
    days: int = 30,
    db: AsyncSession = Depends(get_db),
    _: str = Depends(verify_admin_token),
):
    """Daily accident counts for the last N days."""
    since = datetime.utcnow() - timedelta(days=days)

    result = await db.execute(
        select(
            cast(Accident.reported_at, Date).label("day"),
            func.count(Accident.id).label("count"),
            Accident.severity,
        )
        .where(Accident.reported_at >= since)
        .group_by(cast(Accident.reported_at, Date), Accident.severity)
        .order_by("day")
    )
    rows = result.all()

    from collections import defaultdict
    day_map: dict = defaultdict(lambda: {"total": 0, "low": 0, "medium": 0, "high": 0, "critical": 0})
    for day, count, severity in rows:
        day_str = str(day)
        day_map[day_str]["total"] += count
        sev = severity.value if severity else "medium"
        day_map[day_str][sev] += count

    trend_list = [{"date": d, **v} for d, v in sorted(day_map.items())]

    # Fill missing days with zeros
    all_days = {}
    for i in range(days):
        d = (datetime.utcnow() - timedelta(days=days - 1 - i)).strftime("%Y-%m-%d")
        all_days[d] = {"date": d, "total": 0, "low": 0, "medium": 0, "high": 0, "critical": 0}
    for item in trend_list:
        all_days[item["date"]] = item

    return {"trends": list(all_days.values()), "days": days}


# ──────────────────────────────────────────
# Drivers
# ──────────────────────────────────────────

@router.get("/drivers")
async def get_drivers(
    user_type: Optional[str] = None,
    limit: int = 50,
    offset: int = 0,
    db: AsyncSession = Depends(get_db),
    _: str = Depends(verify_admin_token),
):
    """List all registered drivers with their response stats."""
    query = select(User).order_by(desc(User.created_at))
    if user_type:
        try:
            ut = UserType(user_type)
            query = query.where(User.user_type == ut)
        except ValueError:
            pass

    result = await db.execute(query.limit(limit).offset(offset))
    users = result.scalars().all()

    # Count query
    count_q = select(func.count(User.id))
    if user_type:
        try:
            ut = UserType(user_type)
            count_q = count_q.where(User.user_type == ut)
        except ValueError:
            pass
    total_result = await db.execute(count_q)
    total = total_result.scalar() or 0

    drivers = []
    for u in users:
        # Missions completed
        mission_result = await db.execute(
            select(func.count(Accident.id)).where(
                and_(
                    Accident.accepted_by_user_id == u.id,
                    Accident.status == AccidentStatus.COMPLETED,
                )
            )
        )
        missions_completed = mission_result.scalar() or 0

        # Total accepted
        total_accepted_result = await db.execute(
            select(func.count(Accident.id)).where(
                Accident.accepted_by_user_id == u.id
            )
        )
        total_accepted = total_accepted_result.scalar() or 0

        drivers.append({
            "id": u.id,
            "name": u.name,
            "email": u.email,
            "phone": u.phone,
            "user_type": u.user_type.value,
            "license_number": u.license_number,
            "ambulance_number": u.ambulance_number,
            "vehicle_number": u.vehicle_number,
            "vehicle_type": u.vehicle_type,
            "is_available": u.is_available,
            "is_verified": u.is_verified,
            "email_verified": u.email_verified,
            "is_active": u.is_active,
            "created_at": u.created_at.isoformat() if u.created_at else None,
            "last_location_update": u.last_location_update.isoformat() if u.last_location_update else None,
            "missions_completed": missions_completed,
            "total_accepted": total_accepted,
        })

    return {"drivers": drivers, "total": total}


@router.get("/drivers/{driver_id}")
async def get_driver_detail(
    driver_id: int,
    db: AsyncSession = Depends(get_db),
    _: str = Depends(verify_admin_token),
):
    """Full driver profile with mission history."""
    user_result = await db.execute(select(User).where(User.id == driver_id))
    user = user_result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="Driver not found")

    accidents_result = await db.execute(
        select(Accident)
        .where(Accident.accepted_by_user_id == driver_id)
        .order_by(desc(Accident.reported_at))
        .limit(20)
    )
    accidents = accidents_result.scalars().all()

    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "phone": user.phone,
        "user_type": user.user_type.value,
        "license_number": user.license_number,
        "ambulance_number": user.ambulance_number,
        "vehicle_number": user.vehicle_number,
        "vehicle_type": user.vehicle_type,
        "is_available": user.is_available,
        "is_verified": user.is_verified,
        "email_verified": user.email_verified,
        "is_active": user.is_active,
        "created_at": user.created_at.isoformat() if user.created_at else None,
        "missions": [
            {
                "id": a.id,
                "severity": a.severity.value if a.severity else None,
                "status": a.status.value if a.status else None,
                "region": a.region,
                "hospital_name": a.hospital_name,
                "reported_at": a.reported_at.isoformat() if a.reported_at else None,
                "completed_at": a.completed_at.isoformat() if a.completed_at else None,
                "distance_km": a.distance_km,
                "eta_minutes": a.eta_minutes,
            }
            for a in accidents
        ],
    }


# ──────────────────────────────────────────
# Accidents
# ──────────────────────────────────────────

@router.get("/accidents")
async def get_all_accidents(
    severity: Optional[str] = None,
    acc_status: Optional[str] = None,
    region: Optional[str] = None,
    search: Optional[str] = None,
    days: Optional[int] = None,
    limit: int = 50,
    offset: int = 0,
    db: AsyncSession = Depends(get_db),
    _: str = Depends(verify_admin_token),
):
    """Full filterable accident list."""
    query = select(Accident).order_by(desc(Accident.reported_at))

    if severity:
        try:
            query = query.where(Accident.severity == AccidentSeverity(severity))
        except ValueError:
            pass
    if acc_status:
        try:
            query = query.where(Accident.status == AccidentStatus(acc_status))
        except ValueError:
            pass
    if region:
        query = query.where(Accident.district_code == region.upper())
    if search:
        term = f"%{search}%"
        query = query.where(
            Accident.location_address.ilike(term)
            | Accident.locality.ilike(term)
            | Accident.district_name.ilike(term)
            | Accident.device_id.ilike(term)
        )
    if days:
        since = datetime.utcnow() - timedelta(days=days)
        query = query.where(Accident.reported_at >= since)

    result = await db.execute(query.limit(limit).offset(offset))
    accidents = result.scalars().all()

    # Count
    count_q = select(func.count(Accident.id))
    if severity:
        try:
            count_q = count_q.where(Accident.severity == AccidentSeverity(severity))
        except ValueError:
            pass
    if acc_status:
        try:
            count_q = count_q.where(Accident.status == AccidentStatus(acc_status))
        except ValueError:
            pass
    if region:
        count_q = count_q.where(Accident.district_code == region.upper())
    if search:
        term = f"%{search}%"
        count_q = count_q.where(
            Accident.location_address.ilike(term)
            | Accident.locality.ilike(term)
            | Accident.district_name.ilike(term)
            | Accident.device_id.ilike(term)
        )
    if days:
        count_q = count_q.where(Accident.reported_at >= since)

    total_result = await db.execute(count_q)
    total = total_result.scalar() or 0

    return {
        "accidents": [
            {
                "id": a.id,
                "location_lat": a.location_lat,
                "location_lng": a.location_lng,
                "location_address": a.location_address,
                "region": a.region,
                "district_code": a.district_code,
                "district_name": a.district_name,
                "district_name_ta": a.district_name_ta,
                "locality": a.locality,
                "state_name": a.state_name,
                "geocode_status": a.geocode_status,
                "severity": a.severity.value if a.severity else None,
                "status": a.status.value if a.status else None,
                "description": a.description,
                "device_id": a.device_id,
                "detection_source": a.detection_source,
                "ml_confidence": a.ml_confidence,
                "hospital_name": a.hospital_name,
                "hospital_address": a.hospital_address,
                "accepted_by_user_id": a.accepted_by_user_id,
                "distance_km": a.distance_km,
                "eta_minutes": a.eta_minutes,
                "reported_at": a.reported_at.isoformat() if a.reported_at else None,
                "accepted_at": a.accepted_at.isoformat() if a.accepted_at else None,
                "picked_up_at": a.picked_up_at.isoformat() if a.picked_up_at else None,
                "transported_at": a.transported_at.isoformat() if a.transported_at else None,
                "completed_at": a.completed_at.isoformat() if a.completed_at else None,
            }
            for a in accidents
        ],
        "total": total,
    }


@router.get("/accidents/{accident_id}")
async def get_accident_detail(
    accident_id: int,
    db: AsyncSession = Depends(get_db),
    _: str = Depends(verify_admin_token),
):
    """Single accident full detail."""
    result = await db.execute(select(Accident).where(Accident.id == accident_id))
    a = result.scalar_one_or_none()
    if not a:
        raise HTTPException(status_code=404, detail="Accident not found")

    responder = None
    if a.accepted_by_user_id:
        user_result = await db.execute(select(User).where(User.id == a.accepted_by_user_id))
        u = user_result.scalar_one_or_none()
        if u:
            responder = {
                "id": u.id, "name": u.name, "phone": u.phone,
                "user_type": u.user_type.value,
                "ambulance_number": u.ambulance_number,
            }

    return {
        "id": a.id,
        "location_lat": a.location_lat,
        "location_lng": a.location_lng,
        "location_address": a.location_address,
        "region": a.region,
        "district_code": a.district_code,
        "district_name": a.district_name,
        "district_name_ta": a.district_name_ta,
        "locality": a.locality,
        "state_name": a.state_name,
        "geocode_status": a.geocode_status,
        "geocoded_at": a.geocoded_at.isoformat() if a.geocoded_at else None,
        "geocoder_provider": a.geocoder_provider,
        "severity": a.severity.value if a.severity else None,
        "status": a.status.value if a.status else None,
        "description": a.description,
        "device_id": a.device_id,
        "detection_source": a.detection_source,
        "ml_confidence": a.ml_confidence,
        "hospital_name": a.hospital_name,
        "hospital_address": a.hospital_address,
        "hospital_lat": a.hospital_lat,
        "hospital_lng": a.hospital_lng,
        "distance_km": a.distance_km,
        "eta_minutes": a.eta_minutes,
        "responder": responder,
        "reported_at": a.reported_at.isoformat() if a.reported_at else None,
        "alerted_at": a.alerted_at.isoformat() if a.alerted_at else None,
        "accepted_at": a.accepted_at.isoformat() if a.accepted_at else None,
        "picked_up_at": a.picked_up_at.isoformat() if a.picked_up_at else None,
        "transported_at": a.transported_at.isoformat() if a.transported_at else None,
        "completed_at": a.completed_at.isoformat() if a.completed_at else None,
        "ambulance_alert_sent": a.ambulance_alert_sent,
        "volunteer_alert_sent": a.volunteer_alert_sent,
        "cascade_wave": a.cascade_wave,
    }
