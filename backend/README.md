# Accident App Backend

Real-time accident response system API built with FastAPI and PostgreSQL.

## Setup

1. Create PostgreSQL database:
```sql
CREATE DATABASE accident_app;
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Configure environment:
```bash
cp .env.example .env
# Edit .env with your database credentials
```

4. Run the server:
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## API Documentation

Once running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Endpoints

### Authentication
- `POST /api/auth/register` - Register new driver/volunteer
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/location` - Update location

### Accidents
- `POST /api/accidents` - Report accident (from device)
- `GET /api/accidents` - List accidents
- `POST /api/accidents/{id}/accept` - Accept alert
- `POST /api/accidents/{id}/complete` - Complete response

### Hospitals
- `GET /api/hospitals/nearby` - Get nearby hospitals

### WebSocket
- `ws://localhost:8000/ws/{token}` - Real-time alerts
