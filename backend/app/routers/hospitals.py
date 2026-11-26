from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from app.database import get_db
from app.models.hospital import Hospital
from app.schemas.hospital import HospitalCreate, HospitalResponse, NearbyHospitalResponse
from app.services.hospital_service import get_all_hospitals
from app.services.osm_hospital_service import fetch_nearby_hospitals_osm


router = APIRouter(prefix="/hospitals", tags=["Hospitals"])


@router.get("", response_model=List[HospitalResponse])
async def list_hospitals(db: AsyncSession = Depends(get_db)):
    """Get all hospitals from local database."""
    hospitals = await get_all_hospitals(db)
    return hospitals


@router.get("/nearby")
async def get_nearby_hospitals(
    lat: float = Query(..., ge=-90, le=90),
    lng: float = Query(..., ge=-180, le=180),
    limit: int = Query(10, ge=1, le=20),
    min_results: int = Query(1, ge=1, le=20),
    radius: int = Query(10000, ge=1000, le=50000, description="Search radius in meters"),
    db: AsyncSession = Depends(get_db),
):
    """Get live OpenStreetMap hospitals sorted by straight-line distance."""
    # One bounded live query keeps the tab responsive while returning a full
    # nearby list. The service sorts by distance before applying the limit.
    hospitals = await fetch_nearby_hospitals_osm(
        lat, lng, radius_m=min(radius, 25000), limit=limit
    )
    if hospitals:
        return hospitals

    raise HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail="Live hospital service is temporarily unavailable. Please retry.",
    )


@router.post("", response_model=HospitalResponse, status_code=status.HTTP_201_CREATED)
async def create_hospital(
    hospital_data: HospitalCreate,
    db: AsyncSession = Depends(get_db)
):
    """Create a new hospital (admin only in production)."""
    hospital = Hospital(
        name=hospital_data.name,
        address=hospital_data.address,
        location_lat=hospital_data.location_lat,
        location_lng=hospital_data.location_lng,
        phone=hospital_data.phone,
        emergency_phone=hospital_data.emergency_phone,
        emergency_available=hospital_data.emergency_available,
        beds_available=hospital_data.beds_available,
        has_trauma_center=hospital_data.has_trauma_center,
        has_icu=hospital_data.has_icu
    )
    
    db.add(hospital)
    await db.commit()
    await db.refresh(hospital)
    return hospital


@router.get("/{hospital_id}", response_model=HospitalResponse)
async def get_hospital(
    hospital_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Get a specific hospital by ID."""
    result = await db.execute(
        select(Hospital).where(Hospital.id == hospital_id)
    )
    hospital = result.scalar_one_or_none()
    
    if not hospital:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Hospital not found"
        )
    
    return hospital
