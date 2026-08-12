from typing import Dict, Any, Optional
import jwt
from fastapi import Request
from app import config
from app.database import db_manager

async def get_current_user(request: Request) -> Dict[str, Any]:
    auth_header = request.headers.get("authorization") or request.headers.get("Authorization")
    
    guest_user = {
        "_id": "anonymous-guest",
        "username": "Guest",
        "isGuest": True,
    }
    
    if not auth_header or not auth_header.startswith("Bearer "):
        return guest_user

    token = auth_header.split(" ")[1]
    try:
        payload = jwt.decode(token, config.JWT_SECRET, algorithms=["HS256"])
        user_id = payload.get("sub")
        if not user_id:
            return guest_user
        
        user = await db_manager.find_user_by_id(user_id)
        if user:
            user["_id"] = str(user["_id"])
            return user
        return guest_user
    except Exception:
        return guest_user
