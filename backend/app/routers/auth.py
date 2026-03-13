from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.schemas.user import (
    UserCreate, UserLogin, UserResponse, Token, UserUpdate, 
    UserLocationUpdate, OTPRequest, OTPVerify, OTPResponse
)
from app.services.auth_service import (
    create_user, get_user_by_email, get_user_by_phone,
    authenticate_user, create_user_token
)
from app.services.email_service import create_otp, verify_otp, send_otp_email
from app.utils.dependencies import get_current_user
from app.models.user import User
from datetime import datetime


router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserCreate, db: AsyncSession = Depends(get_db)):
    """Register a new user (ambulance driver or volunteer driver)."""
    # Check if email already exists
    existing_user = await get_user_by_email(db, user_data.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Check if phone already exists
    existing_phone = await get_user_by_phone(db, user_data.phone)
    if existing_phone:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Phone number already registered"
        )
    
    # Validate required fields - License number required for both types
    if not user_data.license_number:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="License number is required for all drivers"
        )
    
    # Create user
    user = await create_user(db, user_data)
    
    # Send OTP for email verification
    try:
        otp_code = await create_otp(db, user.email)
        await send_otp_email(user.email, otp_code)
    except Exception as e:
        # Log error but don't fail registration
        print(f"Failed to send OTP: {e}")
    
    return create_user_token(user)


@router.post("/send-otp", response_model=OTPResponse)
async def send_otp(request: OTPRequest, db: AsyncSession = Depends(get_db)):
    """Send OTP to email for verification."""
    # Check if user exists
    user = await get_user_by_email(db, request.email)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User with this email not found"
        )
    
    # Check if already verified
    if user.email_verified:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email is already verified"
        )
    
    # Create and send OTP
    otp_code = await create_otp(db, request.email)
    email_sent = await send_otp_email(request.email, otp_code)
    
    if not email_sent:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to send OTP email. Please try again."
        )
    
    return OTPResponse(
        message="OTP sent successfully",
        email=request.email,
        expires_in_minutes=3
    )


@router.post("/verify-otp", response_model=UserResponse)
async def verify_email_otp(
    request: OTPVerify, 
    db: AsyncSession = Depends(get_db)
):
    """Verify OTP and mark email as verified."""
    # Get user
    user = await get_user_by_email(db, request.email)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Check if already verified
    if user.email_verified:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email is already verified"
        )
    
    # Verify OTP
    is_valid = await verify_otp(db, request.email, request.otp_code)
    if not is_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired OTP. Please request a new one."
        )
    
    # Mark email as verified
    user.email_verified = True
    await db.commit()
    await db.refresh(user)
    
    return user


@router.post("/resend-otp", response_model=OTPResponse)
async def resend_otp(request: OTPRequest, db: AsyncSession = Depends(get_db)):
    """Resend OTP to email."""
    # Check if user exists
    user = await get_user_by_email(db, request.email)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User with this email not found"
        )
    
    # Check if already verified
    if user.email_verified:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email is already verified"
        )
    
    # Create and send new OTP (this invalidates old ones)
    otp_code = await create_otp(db, request.email)
    email_sent = await send_otp_email(request.email, otp_code)
    
    if not email_sent:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to send OTP email. Please try again."
        )
    
    return OTPResponse(
        message="New OTP sent successfully",
        email=request.email,
        expires_in_minutes=3
    )


@router.post("/login", response_model=Token)
async def login(credentials: UserLogin, db: AsyncSession = Depends(get_db)):
    """Login with email and password."""
    user = await authenticate_user(db, credentials.email, credentials.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    return create_user_token(user)


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(current_user: User = Depends(get_current_user)):
    """Get current user information."""
    return current_user


@router.put("/me", response_model=UserResponse)
async def update_current_user(
    user_update: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Update current user information."""
    if user_update.name is not None:
        current_user.name = user_update.name
    if user_update.phone is not None:
        current_user.phone = user_update.phone
    if user_update.license_number is not None:
        current_user.license_number = user_update.license_number
    if user_update.ambulance_number is not None:
        current_user.ambulance_number = user_update.ambulance_number
    if user_update.vehicle_number is not None:
        current_user.vehicle_number = user_update.vehicle_number
    if user_update.vehicle_type is not None:
        current_user.vehicle_type = user_update.vehicle_type
    if user_update.is_available is not None:
        current_user.is_available = user_update.is_available
    
    await db.commit()
    await db.refresh(current_user)
    return current_user


@router.put("/location", response_model=UserResponse)
async def update_location(
    location: UserLocationUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Update current user's location."""
    current_user.location_lat = location.location_lat
    current_user.location_lng = location.location_lng
    current_user.last_location_update = datetime.utcnow()
    
    await db.commit()
    await db.refresh(current_user)
    return current_user


@router.put("/availability", response_model=UserResponse)
async def toggle_availability(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Toggle user availability status."""
    current_user.is_available = not current_user.is_available
    await db.commit()
    await db.refresh(current_user)
    return current_user
