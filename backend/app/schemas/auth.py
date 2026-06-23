"""Authentication request / response schemas for Slate."""

from typing import Annotated

from pydantic import BaseModel, BeforeValidator, ConfigDict, EmailStr, Field

ObjectIdStr = Annotated[str, BeforeValidator(lambda v: str(v))]


class RegisterRequest(BaseModel):
    """Payload for POST /api/auth/register."""

    name: str = Field(..., min_length=2, max_length=64)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)
    theme: str = Field(default="dark", pattern=r"^(dark|light)$")


class LoginRequest(BaseModel):
    """Payload for POST /api/auth/login."""

    email: EmailStr
    password: str


class UserResponse(BaseModel):
    """Public representation of a user (no password hash)."""

    model_config = ConfigDict(from_attributes=True)

    id: ObjectIdStr
    name: str
    email: str
    theme: str


class AuthResponse(BaseModel):
    """Returned after successful register / login."""

    token: str
    user: UserResponse
