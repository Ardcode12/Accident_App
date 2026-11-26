import os
from pydantic_settings import BaseSettings
from dotenv import load_dotenv
from typing import Optional

load_dotenv()


class Settings(BaseSettings):
    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql+asyncpg://postgres:password@localhost:5432/accident_app")
    DATABASE_URL_SYNC: str = os.getenv("DATABASE_URL_SYNC", "postgresql://postgres:password@localhost:5432/accident_app")
    
    # JWT Settings
    SECRET_KEY: str = os.getenv("SECRET_KEY", "accident-app-dev-secret-key-2024")
    ALGORITHM: str = os.getenv("ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440"))
    
    # Google Maps API
    GOOGLE_MAPS_API_KEY: str = os.getenv("GOOGLE_MAPS_API_KEY", "")
    
    # Server
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", "8000"))
    
    # Alert Cascade Settings
    AMBULANCE_INITIAL_RADIUS_KM: float = float(os.getenv("AMBULANCE_INITIAL_RADIUS_KM", "0.5"))
    VOLUNTEER_INITIAL_RADIUS_KM: float = float(os.getenv("VOLUNTEER_INITIAL_RADIUS_KM", "0.25"))
    RADIUS_INCREMENT_KM: float = float(os.getenv("RADIUS_INCREMENT_KM", "0.5"))
    ALERT_INTERVAL_SECONDS: int = int(os.getenv("ALERT_INTERVAL_SECONDS", "10"))
    CASCADE_MAX_DURATION_MINUTES: int = int(os.getenv("CASCADE_MAX_DURATION_MINUTES", "30"))
    
    # Admin Dashboard
    ADMIN_PASSWORD: str = os.getenv("ADMIN_PASSWORD", "admin123")

    # SMTP Email Configuration
    SMTP_SERVER: str = os.getenv("SMTP_SERVER", "smtp.gmail.com")
    SMTP_PORT: int = int(os.getenv("SMTP_PORT", "587"))
    SMTP_EMAIL: Optional[str] = os.getenv("SMTP_EMAIL", None)
    SMTP_PASSWORD: Optional[str] = os.getenv("SMTP_PASSWORD", None)

    class Config:
        env_file = ".env"


settings = Settings()
