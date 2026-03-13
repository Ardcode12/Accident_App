from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class HospitalBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=200)
    address: str = Field(..., min_length=5, max_length=500)
    location_lat: float = Field(..., ge=-90, le=90)
    location_lng: float = Field(..., ge=-180, le=180)


class HospitalCreate(HospitalBase):
    phone: Optional[str] = None
    emergency_phone: Optional[str] = None
    emergency_available: bool = True
    beds_available: Optional[int] = None
    has_trauma_center: bool = False
    has_icu: bool = False


class HospitalResponse(BaseModel):
    id: int
    name: str
    address: str
    location_lat: float
    location_lng: float
    phone: Optional[str] = None
    emergency_phone: Optional[str] = None
    emergency_available: bool
    beds_available: Optional[int] = None
    has_trauma_center: bool
    has_icu: bool
    created_at: datetime

    class Config:
        from_attributes = True


class NearbyHospitalResponse(HospitalResponse):
    distance_km: float
