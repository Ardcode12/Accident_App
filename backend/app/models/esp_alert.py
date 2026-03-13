from sqlalchemy import Column, Integer, String, Boolean, DateTime, Float, ForeignKey
from sqlalchemy.sql import func
from app.database import Base


class ESPAlert(Base):
    """Alert queue for ESP devices. ML script creates alerts, ESP polls and acknowledges."""
    __tablename__ = "esp_alerts"

    id = Column(Integer, primary_key=True, index=True)
    accident_id = Column(Integer, ForeignKey("accidents.id"), nullable=True)
    device_id = Column(String(100), nullable=True)  # Target specific device, or null for all
    severity = Column(String(50), default="HIGH")
    message = Column(String(500), nullable=True)
    ml_confidence = Column(Float, nullable=True)
    
    # Status
    is_acknowledged = Column(Boolean, default=False)
    acknowledged_at = Column(DateTime(timezone=True), nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    def __repr__(self):
        return f"<ESPAlert {self.id} accident={self.accident_id} ack={self.is_acknowledged}>"
