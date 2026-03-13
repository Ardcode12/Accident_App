import random
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime, timedelta, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from typing import Optional
import logging

from app.models.otp import EmailOTP
from app.config import settings

logger = logging.getLogger(__name__)

# OTP Configuration
OTP_EXPIRY_MINUTES = 3
OTP_LENGTH = 6


def generate_otp() -> str:
    """Generate a 6-digit OTP code."""
    return ''.join([str(random.randint(0, 9)) for _ in range(OTP_LENGTH)])


async def create_otp(db: AsyncSession, email: str) -> str:
    """Create and store a new OTP for the given email."""
    # Invalidate any existing OTPs for this email
    await db.execute(
        delete(EmailOTP).where(EmailOTP.email == email, EmailOTP.is_used == False)
    )
    
    # Generate new OTP
    otp_code = generate_otp()
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=OTP_EXPIRY_MINUTES)
    
    # Store OTP
    otp = EmailOTP(
        email=email,
        otp_code=otp_code,
        expires_at=expires_at,
        is_used=False
    )
    db.add(otp)
    await db.commit()
    
    return otp_code


async def verify_otp(db: AsyncSession, email: str, otp_code: str) -> bool:
    """Verify the OTP code for the given email."""
    result = await db.execute(
        select(EmailOTP).where(
            EmailOTP.email == email,
            EmailOTP.otp_code == otp_code,
            EmailOTP.is_used == False
        )
    )
    otp = result.scalar_one_or_none()
    
    if not otp:
        return False
    
    # Check if expired
    if otp.expires_at < datetime.now(timezone.utc):
        return False
    
    # Mark as used
    otp.is_used = True
    await db.commit()
    
    return True


async def send_otp_email(email: str, otp_code: str) -> bool:
    """Send OTP code to the user's email."""
    try:
        # Email configuration from settings
        smtp_server = getattr(settings, 'SMTP_SERVER', 'smtp.gmail.com')
        smtp_port = getattr(settings, 'SMTP_PORT', 587)
        smtp_email = getattr(settings, 'SMTP_EMAIL', None)
        smtp_password = getattr(settings, 'SMTP_PASSWORD', None)
        
        if not smtp_email or not smtp_password:
            logger.warning("SMTP credentials not configured. OTP email not sent.")
            # For development, log the OTP instead
            logger.info(f"[DEV MODE] OTP for {email}: {otp_code}")
            print(f"\n{'='*50}")
            print(f"📧 OTP VERIFICATION CODE")
            print(f"Email: {email}")
            print(f"OTP: {otp_code}")
            print(f"Valid for: {OTP_EXPIRY_MINUTES} minutes")
            print(f"{'='*50}\n")
            return True
        
        # Create email message
        msg = MIMEMultipart('alternative')
        msg['Subject'] = f'🚑 Emergency Response App - Verification Code: {otp_code}'
        msg['From'] = smtp_email
        msg['To'] = email
        
        # HTML email body
        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; background-color: #f5f5f5; margin: 0; padding: 20px; }}
                .container {{ max-width: 500px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }}
                .header {{ background: linear-gradient(135deg, #DC2626, #991B1B); padding: 30px; text-align: center; }}
                .header h1 {{ color: white; margin: 0; font-size: 24px; }}
                .header p {{ color: rgba(255,255,255,0.8); margin: 10px 0 0; }}
                .content {{ padding: 30px; text-align: center; }}
                .otp-box {{ background: #FEF2F2; border: 2px dashed #DC2626; border-radius: 12px; padding: 20px; margin: 20px 0; }}
                .otp-code {{ font-size: 36px; font-weight: bold; color: #DC2626; letter-spacing: 8px; margin: 0; }}
                .expiry {{ color: #666; font-size: 14px; margin-top: 10px; }}
                .warning {{ background: #FFF7ED; border-left: 4px solid #F97316; padding: 15px; margin: 20px 0; text-align: left; }}
                .footer {{ background: #f9f9f9; padding: 20px; text-align: center; color: #999; font-size: 12px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🚑 Emergency Response</h1>
                    <p>Email Verification</p>
                </div>
                <div class="content">
                    <p>Hello,</p>
                    <p>Your verification code is:</p>
                    <div class="otp-box">
                        <p class="otp-code">{otp_code}</p>
                        <p class="expiry">⏰ Valid for {OTP_EXPIRY_MINUTES} minutes only</p>
                    </div>
                    <div class="warning">
                        ⚠️ <strong>Do not share this code with anyone.</strong> Our team will never ask for your verification code.
                    </div>
                    <p>If you didn't request this code, please ignore this email.</p>
                </div>
                <div class="footer">
                    <p>Emergency Response App - Saving Lives Together</p>
                </div>
            </div>
        </body>
        </html>
        """
        
        text_body = f"""
        Emergency Response App - Email Verification
        
        Your verification code is: {otp_code}
        
        This code is valid for {OTP_EXPIRY_MINUTES} minutes.
        
        Do not share this code with anyone.
        If you didn't request this code, please ignore this email.
        """
        
        msg.attach(MIMEText(text_body, 'plain'))
        msg.attach(MIMEText(html_body, 'html'))
        
        # Send email
        with smtplib.SMTP(smtp_server, smtp_port) as server:
            server.starttls()
            server.login(smtp_email, smtp_password)
            server.sendmail(smtp_email, email, msg.as_string())
        
        logger.info(f"OTP email sent successfully to {email}")
        return True
        
    except Exception as e:
        logger.error(f"Failed to send OTP email to {email}: {str(e)}")
        # For development, still log the OTP
        print(f"\n{'='*50}")
        print(f"📧 OTP VERIFICATION CODE (Email send failed)")
        print(f"Email: {email}")
        print(f"OTP: {otp_code}")
        print(f"Error: {str(e)}")
        print(f"{'='*50}\n")
        return False
