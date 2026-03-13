from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class DeviceRegister(BaseModel):
    device_id: str
    device_type: str = "ESP8266"
    name: Optional[str] = None


class DeviceResponse(BaseModel):
    id: int
    device_id: str
    device_type: str
    name: Optional[str] = None
    is_online: bool
    last_seen: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True


class ESPAlertCreate(BaseModel):
    severity: str = "HIGH"
    message: Optional[str] = None
    ml_confidence: Optional[float] = None
    location_lat: Optional[float] = None
    location_lng: Optional[float] = None


class ESPAlertResponse(BaseModel):
    id: int
    accident_id: Optional[int] = None
    severity: str
    message: Optional[str] = None
    ml_confidence: Optional[float] = None
    is_acknowledged: bool
    created_at: datetime

    class Config:
        from_attributes = True


class LocationUpdate(BaseModel):
    lat: float
    lng: float


class LocationResponse(BaseModel):
    lat: float
    lng: float
    updated_at: datetime
