from sqlalchemy import Column, Integer, String, Float, DateTime, Enum, ForeignKey, Text, Index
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
    __table_args__ = (
        Index("ix_accidents_district_reported", "district_code", "reported_at"),
    )

    id = Column(Integer, primary_key=True, index=True)

    # Location
    location_lat = Column(Float, nullable=False)
    location_lng = Column(Float, nullable=False)
    location_address = Column(String(500), nullable=True)

    # Accident details
    severity = Column(Enum(AccidentSeverity), default=AccidentSeverity.MEDIUM)
    description = Column(Text, nullable=True)
    region = Column(String(150), nullable=True)  # Administrative region / district
    district_code = Column(String(40), nullable=True, index=True)
    district_name = Column(String(100), nullable=True)
    district_name_ta = Column(String(100), nullable=True)
    locality = Column(String(150), nullable=True)
    state_name = Column(String(100), nullable=True)
    geocode_status = Column(String(30), default="pending", index=True)
    geocoded_at = Column(DateTime(timezone=True), nullable=True)
    geocoder_provider = Column(String(50), nullable=True)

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
    picked_up_at = Column(DateTime(timezone=True), nullable=True)
    transported_at = Column(DateTime(timezone=True), nullable=True)
    completed_at = Column(DateTime(timezone=True), nullable=True)

    # Hospital destination selected after pickup
    hospital_name = Column(String(255), nullable=True)
    hospital_address = Column(String(500), nullable=True)
    hospital_lat = Column(Float, nullable=True)
    hospital_lng = Column(Float, nullable=True)

    # Fallback tracking
    ambulance_alert_sent = Column(Integer, default=0)  # Count of ambulance drivers alerted
    volunteer_alert_sent = Column(Integer, default=0)  # Count of volunteers alerted
    is_fallback_active = Column(Integer, default=0)  # 1 if fallback to volunteers activated

    # Cascade tracking
    current_ambulance_radius = Column(Float, default=0.5)  # Current ambulance search radius in km
    current_volunteer_radius = Column(Float, default=0.0)  # Current volunteer search radius in km
    cascade_wave = Column(Integer, default=0)  # Current cascade wave number
    accepted_distance_km = Column(Float, nullable=True)  # Distance of current accepted responder (for nearest-wins)

    def __repr__(self):
        return f"<Accident {self.id} at ({self.location_lat}, {self.location_lng}) - {self.status}>"
