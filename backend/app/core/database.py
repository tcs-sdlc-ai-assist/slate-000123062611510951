import logging

from motor.motor_asyncio import AsyncIOMotorClient

from beanie import init_beanie

from app.core.config import settings

logger = logging.getLogger(__name__)

client: AsyncIOMotorClient | None = None


async def init_db() -> None:
    """Initialise the MongoDB connection and register Beanie document models."""
    global client
    client = AsyncIOMotorClient(settings.MONGODB_URI)
    database = client.get_database("slate")

    # Import models inside this function to avoid circular imports –
    # model modules may import from core, and they don't exist at module-load time.
    from app.models.user import User
    from app.models.note import Note

    await init_beanie(
        database=database,
        document_models=[User, Note],
        allow_index_dropping=True,
    )
    logger.info("Database initialized successfully")


async def close_db() -> None:
    """Close the MongoDB client connection if it is open."""
    global client
    if client:
        client.close()
        logger.info("Database connection closed")
