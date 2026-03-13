from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime
from sqlalchemy.sql import func
from app.database import Base


class Hospital(Base):
    __tablename__ = "hospitals"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    address = Column(String(500), nullable=False)
    
    # Location
    location_lat = Column(Float, nullable=False)
    location_lng = Column(Float, nullable=False)
    
    # Contact
    phone = Column(String(20), nullable=True)
    emergency_phone = Column(String(20), nullable=True)
    
    # Availability
    emergency_available = Column(Boolean, default=True)
    beds_available = Column(Integer, nullable=True)
    
    # Facilities
    has_trauma_center = Column(Boolean, default=False)
    has_icu = Column(Boolean, default=False)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<Hospital {self.name}>"
