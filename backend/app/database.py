from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy import text
from app.config import settings


class Base(DeclarativeBase):
    pass


engine = create_async_engine(settings.DATABASE_URL, echo=True)
async_session_maker = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


async def get_db():
    async with async_session_maker() as session:
        try:
            yield session
        finally:
            await session.close()


async def create_tables():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        # Keep existing installations compatible with the pickup/transport workflow.
        await conn.execute(text("ALTER TABLE accidents ADD COLUMN IF NOT EXISTS picked_up_at TIMESTAMP WITH TIME ZONE"))
        await conn.execute(text("ALTER TABLE accidents ADD COLUMN IF NOT EXISTS transported_at TIMESTAMP WITH TIME ZONE"))
        await conn.execute(text("ALTER TABLE accidents ADD COLUMN IF NOT EXISTS hospital_name VARCHAR(255)"))
        await conn.execute(text("ALTER TABLE accidents ADD COLUMN IF NOT EXISTS hospital_address VARCHAR(500)"))
        await conn.execute(text("ALTER TABLE accidents ADD COLUMN IF NOT EXISTS hospital_lat DOUBLE PRECISION"))
        await conn.execute(text("ALTER TABLE accidents ADD COLUMN IF NOT EXISTS hospital_lng DOUBLE PRECISION"))
        await conn.execute(text("ALTER TABLE accidents ADD COLUMN IF NOT EXISTS region VARCHAR(150)"))
        await conn.execute(text("ALTER TABLE accidents ADD COLUMN IF NOT EXISTS district_code VARCHAR(40)"))
        await conn.execute(text("ALTER TABLE accidents ADD COLUMN IF NOT EXISTS district_name VARCHAR(100)"))
        await conn.execute(text("ALTER TABLE accidents ADD COLUMN IF NOT EXISTS district_name_ta VARCHAR(100)"))
        await conn.execute(text("ALTER TABLE accidents ADD COLUMN IF NOT EXISTS locality VARCHAR(150)"))
        await conn.execute(text("ALTER TABLE accidents ADD COLUMN IF NOT EXISTS state_name VARCHAR(100)"))
        await conn.execute(text("ALTER TABLE accidents ADD COLUMN IF NOT EXISTS geocode_status VARCHAR(30) DEFAULT 'pending'"))
        await conn.execute(text("ALTER TABLE accidents ADD COLUMN IF NOT EXISTS geocoded_at TIMESTAMP WITH TIME ZONE"))
        await conn.execute(text("ALTER TABLE accidents ADD COLUMN IF NOT EXISTS geocoder_provider VARCHAR(50)"))
        await conn.execute(text("CREATE INDEX IF NOT EXISTS ix_accidents_district_code ON accidents (district_code)"))
        await conn.execute(text("CREATE INDEX IF NOT EXISTS ix_accidents_geocode_status ON accidents (geocode_status)"))
        await conn.execute(text("CREATE INDEX IF NOT EXISTS ix_accidents_district_reported ON accidents (district_code, reported_at)"))
