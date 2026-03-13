from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime
from app.models.user import UserType


class UserBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    phone: str = Field(..., min_length=10, max_length=20)


class UserCreate(UserBase):
    password: str = Field(..., min_length=6)
    user_type: UserType
    
    # License number required for both types
    license_number: Optional[str] = None
    
    # For ambulance drivers
    ambulance_number: Optional[str] = None
    
    # For volunteer drivers
    vehicle_number: Optional[str] = None
    vehicle_type: Optional[str] = None
    id_verification: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    phone: str
    user_type: UserType
    license_number: Optional[str] = None
    ambulance_number: Optional[str] = None
    vehicle_number: Optional[str] = None
    vehicle_type: Optional[str] = None
    location_lat: Optional[float] = None
    location_lng: Optional[float] = None
    is_available: bool
    is_verified: bool
    email_verified: bool = False
    created_at: datetime

    class Config:
        from_attributes = True


class UserUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    license_number: Optional[str] = None
    ambulance_number: Optional[str] = None
    vehicle_number: Optional[str] = None
    vehicle_type: Optional[str] = None
    is_available: Optional[bool] = None


class UserLocationUpdate(BaseModel):
    location_lat: float = Field(..., ge=-90, le=90)
    location_lng: float = Field(..., ge=-180, le=180)


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class TokenData(BaseModel):
    user_id: Optional[int] = None
    email: Optional[str] = None


# OTP Schemas
class OTPRequest(BaseModel):
    email: EmailStr


class OTPVerify(BaseModel):
    email: EmailStr
    otp_code: str = Field(..., min_length=6, max_length=6)


class OTPResponse(BaseModel):
    message: str
    email: str
    expires_in_minutes: int = 3

