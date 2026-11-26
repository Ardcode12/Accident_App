import asyncio
from app.database import async_session_maker
from app.models.user import User, UserType
from app.utils.security import get_password_hash

async def seed_users():
    async with async_session_maker() as session:
        # Create Ambulance Driver
        ambulance_driver = User(
            name="John Ambulance",
            email="ambulance@test.com",
            phone="1234567890",
            password_hash=get_password_hash("password123"),
            user_type=UserType.AMBULANCE_DRIVER,
            license_number="LIC-AMB-1234",
            ambulance_number="AMB-999",
            is_verified=True,
            email_verified=True,
            is_active=True
        )

        # Create Volunteer Driver
        volunteer_driver = User(
            name="Jane Volunteer",
            email="volunteer@test.com",
            phone="0987654321",
            password_hash=get_password_hash("password123"),
            user_type=UserType.VOLUNTEER_DRIVER,
            license_number="LIC-VOL-5678",
            vehicle_number="VOL-111",
            vehicle_type="Car",
            is_verified=True,
            email_verified=True,
            is_active=True
        )

        session.add_all([ambulance_driver, volunteer_driver])
        await session.commit()
        print("Successfully created 2 test users!")
        print("Ambulance Driver Login: ambulance@test.com / password123")
        print("Volunteer Driver Login: volunteer@test.com / password123")

if __name__ == "__main__":
    asyncio.run(seed_users())
