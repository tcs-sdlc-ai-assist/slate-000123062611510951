"""Notes router – CRUD, backlinks, import/export endpoints for Slate."""

from beanie import PydanticObjectId
from fastapi import APIRouter, Depends, Query

from app.dependencies import get_current_user
from app.models.user import User
from app.schemas.note import (
    BacklinkResponse,
    ExportResponse,
    ImportRequest,
    ImportResponse,
    NoteCreate,
    NoteResponse,
    NoteUpdate,
    PaginatedNotes,
)
from app.services import notes as notes_service

router = APIRouter(tags=["notes"])  # NO prefix – set in main.py


# ------------------------------------------------------------------
# Collection-level endpoints
# ------------------------------------------------------------------


@router.post("", response_model=NoteResponse, status_code=201)
async def create_note(
    data: NoteCreate,
    user: User = Depends(get_current_user),
) -> NoteResponse:
    """Create a new note for the authenticated user."""
    note = await notes_service.create_note(user.id, data)
    return NoteResponse.model_validate(note)


@router.get("", response_model=PaginatedNotes)
async def list_notes(
    q: str | None = Query(default=None),
    tag: str | None = Query(default=None),
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    user: User = Depends(get_current_user),
) -> PaginatedNotes:
    """Return a paginated, optionally filtered list of the user's notes."""
    return await notes_service.get_notes(user.id, q, tag, limit, offset)


# ------------------------------------------------------------------
# Static sub-paths (MUST be registered BEFORE /{note_id} to avoid
# FastAPI matching "export" / "import" as a PydanticObjectId param)
# ------------------------------------------------------------------


@router.get("/export", response_model=ExportResponse)
async def export_notes(
    user: User = Depends(get_current_user),
) -> ExportResponse:
    """Export all of the user's notes as a single markdown document."""
    return await notes_service.export_notes(user.id)


@router.post("/import", response_model=ImportResponse, status_code=201)
async def import_notes(
    data: ImportRequest,
    user: User = Depends(get_current_user),
) -> ImportResponse:
    """Import notes from a markdown string split by ``#`` headers."""
    return await notes_service.import_notes(user.id, data.markdown)


# ------------------------------------------------------------------
# Single-note endpoints (dynamic /{note_id})
# ------------------------------------------------------------------


@router.get("/{note_id}", response_model=NoteResponse)
async def get_note(
    note_id: PydanticObjectId,
    user: User = Depends(get_current_user),
) -> NoteResponse:
    """Fetch a single note by ID."""
    note = await notes_service.get_note(user.id, note_id)
    return NoteResponse.model_validate(note)


@router.patch("/{note_id}", response_model=NoteResponse)
async def update_note(
    note_id: PydanticObjectId,
    data: NoteUpdate,
    user: User = Depends(get_current_user),
) -> NoteResponse:
    """Partially update a note."""
    note = await notes_service.update_note(user.id, note_id, data)
    return NoteResponse.model_validate(note)


@router.delete("/{note_id}", status_code=204)
async def delete_note(
    note_id: PydanticObjectId,
    user: User = Depends(get_current_user),
) -> None:
    """Delete a note and clean up dangling links."""
    await notes_service.delete_note(user.id, note_id)


@router.get("/{note_id}/backlinks", response_model=list[BacklinkResponse])
async def get_backlinks(
    note_id: PydanticObjectId,
    user: User = Depends(get_current_user),
) -> list[BacklinkResponse]:
    """Return notes that link *to* the given note."""
    return await notes_service.get_backlinks(user.id, note_id)
