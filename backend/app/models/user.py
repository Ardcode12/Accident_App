from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base
import enum


class UserType(str, enum.Enum):
    AMBULANCE_DRIVER = "ambulance_driver"
    VOLUNTEER_DRIVER = "volunteer_driver"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    phone = Column(String(20), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    
    # User type (ambulance driver or volunteer driver)
    user_type = Column(Enum(UserType), nullable=False)
    
    # For ambulance drivers
    license_number = Column(String(50), nullable=True)
    ambulance_number = Column(String(50), nullable=True)
    
    # For volunteer drivers
    vehicle_number = Column(String(50), nullable=True)
    vehicle_type = Column(String(50), nullable=True)  # car, bike, etc.
    id_verification = Column(String(100), nullable=True)  # ID proof reference
    
    # Location tracking
    location_lat = Column(Float, nullable=True)
    location_lng = Column(Float, nullable=True)
    last_location_update = Column(DateTime(timezone=True), nullable=True)
    
    # Status
    is_available = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)  # Admin verification
    email_verified = Column(Boolean, default=False)  # Email OTP verification
    is_active = Column(Boolean, default=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    accepted_accidents = relationship("Accident", back_populates="responder")
    
    def __repr__(self):
        return f"<User {self.name} ({self.user_type})>"
