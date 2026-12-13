from pydantic import BaseModel, EmailStr, Field
from typing import Optional, Literal
from datetime import datetime, timezone

RoleType = Literal["student", "faculty", "parent", "admin"]

class UserRegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=6)
    role: RoleType = "student"

class UserLoginRequest(BaseModel):
    email: EmailStr
    password: str

class UserUpdateRequest(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=100)
    role: Optional[RoleType] = None

class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    role: RoleType
    lastLogin: Optional[datetime] = None
    createdAt: datetime
    updatedAt: datetime

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
