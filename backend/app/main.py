from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.database import create_tables
from app.routers import auth, accidents, hospitals, devices, admin
from app.websocket.manager import manager
from app.utils.security import decode_access_token


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan events."""
    # Startup: Create database tables
    await create_tables()
    print("Database tables created")
    yield
    # Shutdown: Cleanup if needed
    print("Application shutting down")


app = FastAPI(
    title="Accident Response API",
    description="Real-time accident alert and response system for ambulance and volunteer drivers",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware for mobile app
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api")
app.include_router(accidents.router, prefix="/api")
app.include_router(hospitals.router, prefix="/api")
app.include_router(devices.router)  # /api prefix is in the router itself
app.include_router(admin.router)    # /api/admin prefix is in the router itself


@app.get("/")
async def root():
    """Health check endpoint."""
    return {
        "message": "Accident Response API is running",
        "version": "1.0.0",
        "docs": "/docs"
    }


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy"}


@app.websocket("/ws/{token}")
async def websocket_endpoint(websocket: WebSocket, token: str):
    """
    WebSocket endpoint for real-time accident alerts.
    Connect with JWT token for authentication.
    """
    await websocket.accept()
    
    # Decode token to get user info
    payload = decode_access_token(token)
    if not payload:
        await websocket.close(code=4001, reason="Invalid token")
        return
    
    user_id = payload.get("user_id")
    user_type = payload.get("user_type")
    
    if not user_id or not user_type:
        await websocket.close(code=4001, reason="Invalid token data")
        return
    
    # Connect user
    await manager.connect(websocket, user_id, user_type)
    
    try:
        while True:
            # Receive and handle messages from client
            data = await websocket.receive_json()
            
            # Handle different message types
            if data.get("type") == "PING":
                await websocket.send_json({"type": "PONG"})
            elif data.get("type") == "LOCATION_UPDATE":
                # Client sending location update
                pass  # Handle location updates if needed
    
    except WebSocketDisconnect:
        manager.disconnect(user_id)
    except Exception as e:
        print(f"WebSocket error for user {user_id}: {e}")
        manager.disconnect(user_id)


if __name__ == "__main__":
    import uvicorn
    from app.config import settings
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=True)
