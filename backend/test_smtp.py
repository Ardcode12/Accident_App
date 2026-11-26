import smtplib
from app.config import settings

def test_smtp():
    try:
        print(f"Connecting to {settings.SMTP_SERVER}:{settings.SMTP_PORT}")
        server = smtplib.SMTP(settings.SMTP_SERVER, settings.SMTP_PORT)
        server.set_debuglevel(1)
        server.starttls()
        server.login(settings.SMTP_EMAIL, settings.SMTP_PASSWORD)
        print("Login successful!")
        server.quit()
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_smtp()
