"""Slate API – FastAPI application entry point."""

import logging
from contextlib import asynccontextmanager

from beanie import PydanticObjectId
from fastapi import Depends, FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import close_db, init_db
from app.dependencies import get_current_user
from app.models.user import User
from app.routers.auth import router as auth_router
from app.routers.notes import router as notes_router
from app.schemas.note import GraphResponse
from app.services.notes import build_graph

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# ------------------------------------------------------------------
# Lifespan
# ------------------------------------------------------------------


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup / shutdown lifecycle for the Slate API."""
    logger.info("Starting Slate API...")
    await init_db()
    logger.info("Database initialized")
    yield
    await close_db()
    logger.info("Slate API shutdown complete")


# ------------------------------------------------------------------
# Application instance
# ------------------------------------------------------------------

app = FastAPI(
    title="Slate API",
    description="A calm, private second-brain for knowledge workers",
    version="1.0.0",
    lifespan=lifespan,
)

# ------------------------------------------------------------------
# Middleware
# ------------------------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ------------------------------------------------------------------
# Routers – prefix set here, NOT on the APIRouter instances
# ------------------------------------------------------------------

app.include_router(auth_router, prefix="/api/auth")
app.include_router(notes_router, prefix="/api/notes")


# ------------------------------------------------------------------
# Graph endpoint (top-level, not nested under /api/notes)
# ------------------------------------------------------------------


@app.get("/api/graph", response_model=GraphResponse, tags=["graph"])
async def get_graph(
    active_note_id: PydanticObjectId | None = Query(default=None),
    user: User = Depends(get_current_user),
) -> GraphResponse:
    """Return the full knowledge graph for the authenticated user."""
    return await build_graph(user.id, active_note_id)


# ------------------------------------------------------------------
# Health probe
# ------------------------------------------------------------------


@app.get("/api/health", tags=["health"])
async def health():
    """Lightweight liveness check."""
    return {"status": "ok", "service": "slate-api"}
