from typing import List, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.hospital import Hospital
from app.services.location_service import calculate_distance


async def get_all_hospitals(db: AsyncSession) -> List[Hospital]:
    """Get all hospitals from the database."""
    result = await db.execute(select(Hospital))
    return result.scalars().all()


async def find_nearby_hospitals(
    db: AsyncSession,
    lat: float,
    lng: float,
    limit: int = 5
) -> List[Tuple[Hospital, float]]:
    """Find nearby hospitals sorted by distance."""
    result = await db.execute(
        select(Hospital).where(Hospital.emergency_available == True)
    )
    hospitals = result.scalars().all()
    
    hospital_distances = []
    for hospital in hospitals:
        distance = calculate_distance(lat, lng, hospital.location_lat, hospital.location_lng)
        hospital_distances.append((hospital, distance))
    
    # Sort by distance and return top N
    hospital_distances.sort(key=lambda x: x[1])
    return hospital_distances[:limit]
