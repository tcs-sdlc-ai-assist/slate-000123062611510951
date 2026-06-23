import asyncio
import logging
from datetime import UTC, datetime, timedelta

from jose import JWTError, jwt
from passlib.context import CryptContext

from app.core.config import settings

logger = logging.getLogger(__name__)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


async def hash_password(password: str) -> str:
    """Hash password using bcrypt in a thread pool to avoid blocking."""
    return await asyncio.to_thread(pwd_context.hash, password)


async def verify_password(plain: str, hashed: str) -> bool:
    """Verify password against hash in a thread pool."""
    return await asyncio.to_thread(pwd_context.verify, plain, hashed)


def create_access_token(user_id: str) -> str:
    """Create JWT with 'sub' claim set to user_id."""
    expire = datetime.now(UTC) + timedelta(hours=settings.JWT_EXPIRY_HOURS)
    payload: dict = {"sub": user_id, "exp": expire}
    return jwt.encode(payload, settings.JWT_SECRET, algorithm="HS256")


def decode_access_token(token: str) -> dict:
    """Decode and validate JWT. Raises JWTError on failure."""
    return jwt.decode(token, settings.JWT_SECRET, algorithms=["HS256"])
