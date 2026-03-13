from geopy.distance import geodesic
from typing import List, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from app.models.user import User, UserType
from app.config import settings


def calculate_distance(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Calculate distance between two points in kilometers."""
    return geodesic((lat1, lng1), (lat2, lng2)).kilometers


def calculate_eta(distance_km: float, avg_speed_kmh: float = 40) -> int:
    """Calculate estimated time of arrival in minutes."""
    return max(1, int((distance_km / avg_speed_kmh) * 60))


async def find_nearby_users(
    db: AsyncSession,
    lat: float,
    lng: float,
    user_type: UserType,
    radius_km: float
) -> List[Tuple[User, float]]:
    """Find nearby users of a specific type within a radius."""
    result = await db.execute(
        select(User).where(
            and_(
                User.user_type == user_type,
                User.is_available == True,
                User.is_active == True,
                User.location_lat.isnot(None),
                User.location_lng.isnot(None)
            )
        )
    )
    users = result.scalars().all()
    
    nearby_users = []
    for user in users:
        distance = calculate_distance(lat, lng, user.location_lat, user.location_lng)
        if distance <= radius_km:
            nearby_users.append((user, distance))
    
    # Sort by distance (nearest first)
    nearby_users.sort(key=lambda x: x[1])
    return nearby_users


async def find_nearby_ambulance_drivers(
    db: AsyncSession,
    lat: float,
    lng: float
) -> List[Tuple[User, float]]:
    """Find nearby ambulance drivers."""
    return await find_nearby_users(
        db, lat, lng,
        UserType.AMBULANCE_DRIVER,
        settings.DRIVER_SEARCH_RADIUS_KM
    )


async def find_nearby_volunteer_drivers(
    db: AsyncSession,
    lat: float,
    lng: float
) -> List[Tuple[User, float]]:
    """Find nearby volunteer drivers."""
    return await find_nearby_users(
        db, lat, lng,
        UserType.VOLUNTEER_DRIVER,
        settings.VOLUNTEER_SEARCH_RADIUS_KM
    )
