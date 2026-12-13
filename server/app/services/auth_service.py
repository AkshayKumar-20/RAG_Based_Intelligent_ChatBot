import uuid
from datetime import datetime, timezone
from typing import Optional, Dict, Any
from fastapi import HTTPException, status
from app.config.database import get_users_collection
from app.utils.security import hash_password, verify_password, create_access_token
from app.models.user import UserRegisterRequest, UserLoginRequest, UserUpdateRequest, UserResponse, TokenResponse

class AuthService:
    async def register(self, req: UserRegisterRequest) -> TokenResponse:
        users_col = get_users_collection()
        email_clean = req.email.strip().lower()

        # Security check: Never allow public self-registration as "admin"
        if req.role == "admin":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Administrator accounts cannot be created via public registration. Please contact the IT Administration office."
            )

        existing = await users_col.find_one({"email": email_clean})
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="A user with this email address already exists."
            )

        user_id = str(uuid.uuid4())
        now = datetime.now(timezone.utc)
        user_doc = {
            "_id": user_id,
            "name": req.name.strip(),
            "email": email_clean,
            "password": hash_password(req.password),
            "role": req.role,
            "lastLogin": now,
            "createdAt": now,
            "updatedAt": now
        }

        await users_col.insert_one(user_doc)

        token = create_access_token({"sub": user_id, "email": email_clean, "role": req.role})

        user_resp = UserResponse(
            id=user_id,
            name=user_doc["name"],
            email=user_doc["email"],
            role=user_doc["role"],
            lastLogin=user_doc["lastLogin"],
            createdAt=user_doc["createdAt"],
            updatedAt=user_doc["updatedAt"]
        )

        return TokenResponse(access_token=token, token_type="bearer", user=user_resp)

    async def login(self, req: UserLoginRequest) -> TokenResponse:
        users_col = get_users_collection()
        email_clean = req.email.strip().lower()

        user = await users_col.find_one({"email": email_clean})
        if not user or not verify_password(req.password, user.get("password", "")):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password."
            )

        user_id = str(user["_id"])
        now = datetime.now(timezone.utc)
        await users_col.update_one({"_id": user["_id"]}, {"$set": {"lastLogin": now}})

        token = create_access_token({"sub": user_id, "email": email_clean, "role": user.get("role", "student")})

        user_resp = UserResponse(
            id=user_id,
            name=user["name"],
            email=user["email"],
            role=user.get("role", "student"),
            lastLogin=now,
            createdAt=user.get("createdAt", now),
            updatedAt=user.get("updatedAt", now)
        )

        return TokenResponse(access_token=token, token_type="bearer", user=user_resp)

    async def get_user_profile(self, user_id: str) -> UserResponse:
        users_col = get_users_collection()
        user = await users_col.find_one({"_id": user_id})
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

        now = datetime.now(timezone.utc)
        return UserResponse(
            id=str(user["_id"]),
            name=user["name"],
            email=user["email"],
            role=user.get("role", "student"),
            lastLogin=user.get("lastLogin"),
            createdAt=user.get("createdAt", now),
            updatedAt=user.get("updatedAt", now)
        )

    async def update_user_profile(self, user_id: str, req: UserUpdateRequest, current_user_role: str) -> UserResponse:
        users_col = get_users_collection()
        user = await users_col.find_one({"_id": user_id})
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

        update_fields: Dict[str, Any] = {}
        if req.name and req.name.strip():
            update_fields["name"] = req.name.strip()

        if req.role and req.role != user.get("role"):
            # Users can never change their own role; roles are strictly institutional
            if current_user_role != "admin":
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Unauthorized: User role is read-only and cannot be modified."
                )
            update_fields["role"] = req.role

        if not update_fields:
            return await self.get_user_profile(user_id)

        now = datetime.now(timezone.utc)
        update_fields["updatedAt"] = now

        await users_col.update_one({"_id": user_id}, {"$set": update_fields})
        return await self.get_user_profile(user_id)

    async def ensure_default_accounts(self):
        """Ensure default admin and demo student accounts exist in the database by email."""
        users_col = get_users_collection()
        now = datetime.now(timezone.utc)

        # 1. Default Admin
        admin_user = await users_col.find_one({"email": "admin@campusai.edu"})
        if not admin_user:
            await users_col.insert_one({
                "_id": "admin_default_id",
                "name": "Campus Administrator",
                "email": "admin@campusai.edu",
                "password": hash_password("Admin@123"),
                "role": "admin",
                "lastLogin": now,
                "createdAt": now,
                "updatedAt": now
            })

        # 2. Default Demo Student
        student_user = await users_col.find_one({"email": "student@campusai.edu"})
        if not student_user:
            await users_col.insert_one({
                "_id": "student_default_id",
                "name": "Alex Morgan",
                "email": "student@campusai.edu",
                "password": hash_password("Student@123"),
                "role": "student",
                "lastLogin": now,
                "createdAt": now,
                "updatedAt": now
            })

auth_service = AuthService()
