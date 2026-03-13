from sqlalchemy import Column, Integer, String, Boolean, DateTime
from sqlalchemy.sql import func
from app.database import Base


class Device(Base):
    __tablename__ = "devices"

    id = Column(Integer, primary_key=True, index=True)
    device_id = Column(String(100), unique=True, index=True, nullable=False)  # ESP chip ID
    device_type = Column(String(50), default="ESP8266")  # ESP8266 or ESP32
    name = Column(String(100), nullable=True)  # Friendly name like "Roadside Unit 1"
    is_online = Column(Boolean, default=False)
    last_seen = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    def __repr__(self):
        return f"<Device {self.device_id} ({self.device_type}) online={self.is_online}>"
