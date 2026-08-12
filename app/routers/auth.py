from typing import Optional
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, EmailStr
from app.services import auth_service

router = APIRouter(prefix="/api/auth", tags=["auth"])

class RegisterSchema(BaseModel):
    email: EmailStr
    password: str
    username: Optional[str] = None

class LoginSchema(BaseModel):
    email: EmailStr
    password: str

class GoogleAuthSchema(BaseModel):
    credential: Optional[str] = None
    token: Optional[str] = None

@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register(body: RegisterSchema):
    res = await auth_service.register(
        email=body.email, 
        password=body.password, 
        username=body.username
    )
    return res

@router.post("/login", status_code=status.HTTP_200_OK)
async def login(body: LoginSchema):
    res = await auth_service.login(email=body.email, password=body.password)
    return res

@router.post("/google", status_code=status.HTTP_200_OK)
async def google_auth(body: GoogleAuthSchema):
    cred = body.credential or body.token or "demo"
    res = await auth_service.google_login(credential=cred)
    return res
