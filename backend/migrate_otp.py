"""
Migration script to add email_verified column to users table
and create email_otps table for OTP verification.
"""
import asyncio
import sys
sys.path.insert(0, '.')

from sqlalchemy import text
from app.database import engine


async def migrate():
    """Run database migrations."""
    async with engine.begin() as conn:
        # Add email_verified column to users table if it doesn't exist
        print("Adding email_verified column to users table...")
        await conn.execute(text("""
            DO $$
            BEGIN
                IF NOT EXISTS (
                    SELECT 1 FROM information_schema.columns 
                    WHERE table_name = 'users' AND column_name = 'email_verified'
                ) THEN
                    ALTER TABLE users ADD COLUMN email_verified BOOLEAN DEFAULT FALSE;
                END IF;
            END $$;
        """))
        print("✅ email_verified column added (or already exists)")
        
        # Create email_otps table if it doesn't exist
        print("Creating email_otps table...")
        await conn.execute(text("""
            CREATE TABLE IF NOT EXISTS email_otps (
                id SERIAL PRIMARY KEY,
                email VARCHAR(100) NOT NULL,
                otp_code VARCHAR(6) NOT NULL,
                expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
                is_used BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );
        """))
        print("✅ email_otps table created (or already exists)")
        
        # Create index on email column for faster lookups
        await conn.execute(text("""
            CREATE INDEX IF NOT EXISTS idx_email_otps_email ON email_otps(email);
        """))
        print("✅ Index on email_otps.email created (or already exists)")
        
    print("\n🎉 Migration completed successfully!")


if __name__ == "__main__":
    asyncio.run(migrate())
