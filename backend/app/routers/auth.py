"""Auth router – registration and login endpoints for Slate."""

from fastapi import APIRouter

from app.schemas.auth import AuthResponse, LoginRequest, RegisterRequest
from app.services.auth import login_user, register_user

router = APIRouter(tags=["auth"])  # prefix set in main.py via include_router


@router.post("/register", response_model=AuthResponse, status_code=201)
async def register(data: RegisterRequest) -> AuthResponse:
    """Register a new Slate user account."""
    return await register_user(data)


@router.post("/login", response_model=AuthResponse)
async def login(data: LoginRequest) -> AuthResponse:
    """Authenticate and receive a JWT."""
    return await login_user(data.email, data.password)
