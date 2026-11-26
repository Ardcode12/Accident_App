from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from app.models.accident import AccidentSeverity, AccidentStatus


class AccidentBase(BaseModel):
    location_lat: float = Field(..., ge=-90, le=90)
    location_lng: float = Field(..., ge=-180, le=180)
    severity: AccidentSeverity = AccidentSeverity.MEDIUM
    description: Optional[str] = None


class AccidentCreate(AccidentBase):
    device_id: Optional[str] = None
    location_address: Optional[str] = None
    region: Optional[str] = None
    district_code: Optional[str] = None
    district_name: Optional[str] = None
    district_name_ta: Optional[str] = None
    locality: Optional[str] = None
    state_name: Optional[str] = None
    geocode_status: Optional[str] = None
    geocoded_at: Optional[datetime] = None


class AccidentResponse(BaseModel):
    id: int
    location_lat: float
    location_lng: float
    location_address: Optional[str] = None
    severity: AccidentSeverity
    description: Optional[str] = None
    device_id: Optional[str] = None
    status: AccidentStatus
    accepted_by_user_id: Optional[int] = None
    distance_km: Optional[float] = None
    eta_minutes: Optional[int] = None
    reported_at: datetime
    alerted_at: Optional[datetime] = None
    accepted_at: Optional[datetime] = None
    picked_up_at: Optional[datetime] = None
    transported_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    hospital_name: Optional[str] = None
    hospital_address: Optional[str] = None
    hospital_lat: Optional[float] = None
    hospital_lng: Optional[float] = None
    is_fallback_active: int = 0
    current_ambulance_radius: Optional[float] = None
    current_volunteer_radius: Optional[float] = None
    cascade_wave: Optional[int] = None

    class Config:
        from_attributes = True


class AccidentUpdate(BaseModel):
    status: Optional[AccidentStatus] = None
    description: Optional[str] = None


class AccidentAccept(BaseModel):
    user_lat: float = Field(..., ge=-90, le=90)
    user_lng: float = Field(..., ge=-180, le=180)


class HospitalDestination(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    address: Optional[str] = Field(None, max_length=500)
    location_lat: float = Field(..., ge=-90, le=90)
    location_lng: float = Field(..., ge=-180, le=180)


class AccidentListResponse(BaseModel):
    accidents: List[AccidentResponse]
    total: int
