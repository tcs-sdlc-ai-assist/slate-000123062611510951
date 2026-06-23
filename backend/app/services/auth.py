"""Authentication service – register and login logic for Slate."""

import logging

from fastapi import HTTPException, status

from app.core.security import create_access_token, hash_password, verify_password
from app.models.user import User
from app.schemas.auth import AuthResponse, RegisterRequest, UserResponse

logger = logging.getLogger(__name__)


async def register_user(data: RegisterRequest) -> AuthResponse:
    """Create a new user account and return a JWT + user payload."""

    existing = await User.find_one(User.email == data.email)
    if existing:
        logger.warning("Registration attempt with existing email: %s", data.email)
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered",
        )

    hashed = await hash_password(data.password)
    user = User(
        name=data.name,
        email=data.email,
        password_hash=hashed,
        theme=data.theme,
    )
    await user.insert()
    logger.info("New user registered: %s", user.id)

    token = create_access_token(str(user.id))
    return AuthResponse(token=token, user=UserResponse.model_validate(user))


async def login_user(email: str, password: str) -> AuthResponse:
    """Authenticate an existing user and return a JWT + user payload."""

    user = await User.find_one(User.email == email)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    if not await verify_password(password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    logger.info("User logged in: %s", user.id)
    token = create_access_token(str(user.id))
    return AuthResponse(token=token, user=UserResponse.model_validate(user))
