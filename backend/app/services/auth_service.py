from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Optional
from app.models.user import User
from app.schemas.user import UserCreate, UserResponse, Token
from app.utils.security import get_password_hash, verify_password, create_access_token


async def create_user(db: AsyncSession, user_data: UserCreate) -> User:
    """Create a new user in the database."""
    hashed_password = get_password_hash(user_data.password)
    
    user = User(
        name=user_data.name,
        email=user_data.email,
        phone=user_data.phone,
        password_hash=hashed_password,
        user_type=user_data.user_type,
        license_number=user_data.license_number,
        ambulance_number=user_data.ambulance_number,
        vehicle_number=user_data.vehicle_number,
        vehicle_type=user_data.vehicle_type,
        id_verification=user_data.id_verification,
    )
    
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user


async def get_user_by_email(db: AsyncSession, email: str) -> Optional[User]:
    """Get a user by email."""
    result = await db.execute(select(User).where(User.email == email))
    return result.scalar_one_or_none()


async def get_user_by_phone(db: AsyncSession, phone: str) -> Optional[User]:
    """Get a user by phone number."""
    result = await db.execute(select(User).where(User.phone == phone))
    return result.scalar_one_or_none()


async def authenticate_user(db: AsyncSession, email: str, password: str) -> Optional[User]:
    """Authenticate a user by email and password."""
    user = await get_user_by_email(db, email)
    if not user:
        return None
    if not verify_password(password, user.password_hash):
        return None
    return user


def create_user_token(user: User) -> Token:
    """Create a JWT token for the user."""
    access_token = create_access_token(
        data={"user_id": user.id, "email": user.email, "user_type": user.user_type.value}
    )
    return Token(
        access_token=access_token,
        token_type="bearer",
        user=UserResponse.model_validate(user)
    )
