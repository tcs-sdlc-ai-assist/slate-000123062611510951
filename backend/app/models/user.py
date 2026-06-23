from datetime import UTC, datetime
from typing import Annotated

from beanie import Document, Indexed
from pydantic import EmailStr, Field


class User(Document):
    """Registered Slate user."""

    name: str = Field(..., min_length=2, max_length=64)
    email: Annotated[EmailStr, Indexed(unique=True)]
    password_hash: str
    theme: str = Field(default="dark", pattern=r"^(dark|light)$")
    created_at: datetime = Field(default_factory=lambda: datetime.now(UTC))

    class Settings:
        name = "users"
