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
    completed_at: Optional[datetime] = None
    is_fallback_active: int

    class Config:
        from_attributes = True


class AccidentUpdate(BaseModel):
    status: Optional[AccidentStatus] = None
    description: Optional[str] = None


class AccidentAccept(BaseModel):
    user_lat: float = Field(..., ge=-90, le=90)
    user_lng: float = Field(..., ge=-180, le=180)


class AccidentListResponse(BaseModel):
    accidents: List[AccidentResponse]
    total: int
