from fastapi import APIRouter, Depends
from app.controllers.auth_controller import auth_controller
from app.models.user import UserRegisterRequest, UserLoginRequest, UserUpdateRequest, UserResponse, TokenResponse
from app.middleware.auth import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=TokenResponse)
async def register(req: UserRegisterRequest):
    return await auth_controller.register(req)

@router.post("/login", response_model=TokenResponse)
async def login(req: UserLoginRequest):
    return await auth_controller.login(req)

@router.get("/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return await auth_controller.get_me(current_user)

@router.put("/profile", response_model=UserResponse)
async def update_profile(req: UserUpdateRequest, current_user: dict = Depends(get_current_user)):
    return await auth_controller.update_profile(current_user, req)

@router.post("/logout")
async def logout(current_user: dict = Depends(get_current_user)):
    return await auth_controller.logout()
