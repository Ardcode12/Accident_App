from sqlalchemy import Column, Integer, String, Float, DateTime, Enum, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base
import enum


class AccidentSeverity(str, enum.Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class AccidentStatus(str, enum.Enum):
    PENDING = "pending"
    ALERTED = "alerted"
    ACCEPTED = "accepted"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class Accident(Base):
    __tablename__ = "accidents"

    id = Column(Integer, primary_key=True, index=True)
    
    # Location
    location_lat = Column(Float, nullable=False)
    location_lng = Column(Float, nullable=False)
    location_address = Column(String(500), nullable=True)
    
    # Accident details
    severity = Column(Enum(AccidentSeverity), default=AccidentSeverity.MEDIUM)
    description = Column(Text, nullable=True)
    
    # Detection device info
    device_id = Column(String(100), nullable=True)  # Roadside device ID
    detection_source = Column(String(50), nullable=True)  # "ml_camera", "manual", "sensor"
    ml_confidence = Column(Float, nullable=True)  # ML model confidence score
    
    # Status tracking
    status = Column(Enum(AccidentStatus), default=AccidentStatus.PENDING)
    
    # Response tracking
    accepted_by_user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    responder = relationship("User", back_populates="accepted_accidents")
    
    # Distance and ETA (calculated when accepted)
    distance_km = Column(Float, nullable=True)
    eta_minutes = Column(Integer, nullable=True)
    
    # Timestamps
    reported_at = Column(DateTime(timezone=True), server_default=func.now())
    alerted_at = Column(DateTime(timezone=True), nullable=True)
    accepted_at = Column(DateTime(timezone=True), nullable=True)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    
    # Fallback tracking
    ambulance_alert_sent = Column(Integer, default=0)  # Count of ambulance drivers alerted
    volunteer_alert_sent = Column(Integer, default=0)  # Count of volunteers alerted
    is_fallback_active = Column(Integer, default=0)  # 1 if fallback to volunteers activated
    
    def __repr__(self):
        return f"<Accident {self.id} at ({self.location_lat}, {self.location_lng}) - {self.status}>"
