from fastapi import HTTPException
from app.services.auth_service import auth_service
from app.models.user import UserRegisterRequest, UserLoginRequest, UserUpdateRequest, UserResponse, TokenResponse

class AuthController:
    async def register(self, req: UserRegisterRequest) -> TokenResponse:
        return await auth_service.register(req)

    async def login(self, req: UserLoginRequest) -> TokenResponse:
        return await auth_service.login(req)

    async def get_me(self, current_user: dict) -> UserResponse:
        return await auth_service.get_user_profile(current_user["id"])

    async def update_profile(self, current_user: dict, req: UserUpdateRequest) -> UserResponse:
        return await auth_service.update_user_profile(
            user_id=current_user["id"],
            req=req,
            current_user_role=current_user.get("role", "student")
        )

    async def logout(self) -> dict:
        return {"message": "Successfully logged out."}

auth_controller = AuthController()
