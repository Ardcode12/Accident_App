from typing import Dict, List, Optional
from fastapi import WebSocket
import json


class ConnectionManager:
    """Manage WebSocket connections for real-time alerts."""
    
    def __init__(self):
        # Active connections by user_id
        self.active_connections: Dict[int, WebSocket] = {}
        # User types for routing alerts
        self.user_types: Dict[int, str] = {}
    
    async def connect(self, websocket: WebSocket, user_id: int, user_type: str):
        """Store a WebSocket connection (already accepted by the endpoint)."""
        self.active_connections[user_id] = websocket
        self.user_types[user_id] = user_type
        print(f"User {user_id} ({user_type}) connected. Total connections: {len(self.active_connections)}")
    
    def disconnect(self, user_id: int):
        """Remove a WebSocket connection."""
        if user_id in self.active_connections:
            del self.active_connections[user_id]
        if user_id in self.user_types:
            del self.user_types[user_id]
        print(f"User {user_id} disconnected. Total connections: {len(self.active_connections)}")
    
    async def send_personal_message(self, message: dict, user_id: int):
        """Send a message to a specific user."""
        if user_id in self.active_connections:
            try:
                await self.active_connections[user_id].send_json(message)
                return True
            except Exception as e:
                print(f"Error sending to user {user_id}: {e}")
                self.disconnect(user_id)
                return False
        return False
    
    async def send_to_users(self, message: dict, user_ids: List[int]) -> int:
        """Send a message to multiple users. Returns count of successful sends."""
        success_count = 0
        for user_id in user_ids:
            if await self.send_personal_message(message, user_id):
                success_count += 1
        return success_count
    
    async def broadcast_to_type(self, message: dict, user_type: str) -> int:
        """Broadcast a message to all users of a specific type."""
        user_ids = [
            uid for uid, utype in self.user_types.items()
            if utype == user_type
        ]
        return await self.send_to_users(message, user_ids)
    
    def get_connected_users_by_type(self, user_type: str) -> List[int]:
        """Get list of connected user IDs by type."""
        return [
            uid for uid, utype in self.user_types.items()
            if utype == user_type
        ]
    
    def is_user_connected(self, user_id: int) -> bool:
        """Check if a user is connected."""
        return user_id in self.active_connections


# Global connection manager instance
manager = ConnectionManager()
