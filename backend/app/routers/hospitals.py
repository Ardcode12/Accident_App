from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from app.database import get_db
from app.models.hospital import Hospital
from app.schemas.hospital import HospitalCreate, HospitalResponse, NearbyHospitalResponse
from app.services.hospital_service import find_nearby_hospitals, get_all_hospitals


router = APIRouter(prefix="/hospitals", tags=["Hospitals"])


@router.get("", response_model=List[HospitalResponse])
async def list_hospitals(db: AsyncSession = Depends(get_db)):
    """Get all hospitals."""
    hospitals = await get_all_hospitals(db)
    return hospitals


@router.get("/nearby", response_model=List[NearbyHospitalResponse])
async def get_nearby_hospitals(
    lat: float,
    lng: float,
    limit: int = 5,
    db: AsyncSession = Depends(get_db)
):
    """Get nearby hospitals sorted by distance."""
    hospital_distances = await find_nearby_hospitals(db, lat, lng, limit)
    
    result = []
    for hospital, distance in hospital_distances:
        hospital_data = NearbyHospitalResponse.model_validate(hospital)
        hospital_data.distance_km = round(distance, 2)
        result.append(hospital_data)
    
    return result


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
