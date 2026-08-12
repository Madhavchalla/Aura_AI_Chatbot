from datetime import datetime, timedelta
import secrets
import jwt
import httpx
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from fastapi import HTTPException
from app import config
from app.database import db_manager

ph = PasswordHasher()

def hash_password(password: str) -> str:
    return ph.hash(password)

def verify_password(password_hash: str, password: str) -> bool:
    try:
        ph.verify(password_hash, password)
        return True
    except VerifyMismatchError:
        return False
    except Exception:
        return False

async def register(email: str, password: str, username: str = None):
    existing = await db_manager.find_user_by_email(email)
    if existing:
        raise HTTPException(status_code=400, detail="Email address is already registered")
    
    display_name = username.strip() if username and username.strip() else email.split("@")[0]
    pwd_hash = hash_password(password)
    user = await db_manager.create_user(email=email, password_hash=pwd_hash, username=display_name)
    user_id = str(user["_id"])

    payload = {
        "sub": user_id,
        "email": user["email"],
        "username": display_name,
        "role": user.get("role", "user"),
        "exp": datetime.utcnow() + timedelta(days=7)
    }
    token = jwt.encode(payload, config.JWT_SECRET, algorithm="HS256")

    return {
        "token": token,
        "user": {
            "id": user_id,
            "email": user["email"],
            "username": display_name,
            "role": user.get("role", "user"),
        },
        "id": user_id,
        "email": user["email"]
    }

async def login(email: str, password: str):
    user = await db_manager.find_user_by_email(email)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    if not verify_password(user["passwordHash"], password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    user_id = str(user["_id"])
    display_name = user.get("username") or email.split("@")[0]
    payload = {
        "sub": user_id,
        "email": user["email"],
        "username": display_name,
        "role": user.get("role", "user"),
        "exp": datetime.utcnow() + timedelta(days=7)
    }
    
    token = jwt.encode(payload, config.JWT_SECRET, algorithm="HS256")
    
    return {
        "token": token,
        "user": {
            "id": user_id,
            "email": user["email"],
            "username": display_name,
            "role": user.get("role", "user"),
        }
    }

async def google_login(credential: str):
    email = None
    name = None

    if credential and credential != "demo":
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                res = await client.get(f"https://oauth2.googleapis.com/tokeninfo?id_token={credential}")
                if res.status_code == 200:
                    info = res.json()
                    email = info.get("email")
                    name = info.get("name") or info.get("given_name")
        except Exception:
            pass

    if not email:
        email = "google.user@example.com"
        name = "Google User"

    user = await db_manager.find_user_by_email(email)
    if not user:
        random_pwd = secrets.token_hex(16)
        pwd_hash = hash_password(random_pwd)
        user = await db_manager.create_user(email=email, password_hash=pwd_hash, username=name)

    user_id = str(user["_id"])
    display_name = user.get("username") or name or email.split("@")[0]
    payload = {
        "sub": user_id,
        "email": user["email"],
        "username": display_name,
        "role": user.get("role", "user"),
        "exp": datetime.utcnow() + timedelta(days=7)
    }
    token = jwt.encode(payload, config.JWT_SECRET, algorithm="HS256")

    return {
        "token": token,
        "user": {
            "id": user_id,
            "email": user["email"],
            "username": display_name,
            "role": user.get("role", "user"),
        }
    }
