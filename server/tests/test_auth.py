import pytest
from app.utils.security import hash_password, verify_password, create_access_token, decode_access_token
from app.services.auth_service import auth_service
from app.models.user import UserRegisterRequest, UserLoginRequest

@pytest.mark.asyncio
async def test_password_hashing():
    pwd = "SecurePassword123"
    hashed = hash_password(pwd)
    assert hashed != pwd
    assert verify_password(pwd, hashed) is True
    assert verify_password("WrongPassword", hashed) is False

@pytest.mark.asyncio
async def test_jwt_token_flow():
    payload = {"sub": "user_test_123", "email": "test@campusai.edu", "role": "student"}
    token = create_access_token(payload)
    assert isinstance(token, str)
    decoded = decode_access_token(token)
    assert decoded is not None
    assert decoded["sub"] == "user_test_123"
    assert decoded["email"] == "test@campusai.edu"

@pytest.mark.asyncio
async def test_user_registration_and_login():
    import uuid
    unique_email = f"test_{uuid.uuid4().hex[:8]}@campusai.edu"
    req = UserRegisterRequest(
        name="Test Student",
        email=unique_email,
        password="Password@123",
        role="student"
    )
    # Register
    res = await auth_service.register(req)
    assert res.access_token is not None
    assert res.user.email == unique_email
    assert res.user.role == "student"

    # Login
    login_req = UserLoginRequest(
        email=unique_email,
        password="Password@123"
    )
    login_res = await auth_service.login(login_req)
    assert login_res.access_token is not None
    assert login_res.user.id == res.user.id
