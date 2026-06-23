"""Note service – all note CRUD, search, graph, import/export for Slate."""

import logging
import re
from datetime import UTC, datetime

from beanie import PydanticObjectId
from fastapi import HTTPException, status

from app.models.note import Block, Note
from app.schemas.note import (
    BacklinkResponse,
    ExportResponse,
    GraphEdge,
    GraphNode,
    GraphResponse,
    ImportResponse,
    NoteResponse,
    PaginatedNotes,
)
from app.schemas.note import NoteCreate, NoteUpdate  # noqa: F811 – grouped for clarity

logger = logging.getLogger(__name__)

WIKI_LINK_RE = re.compile(r"\[\[(.*?)\]\]")


# ------------------------------------------------------------------
# Internal helpers
# ------------------------------------------------------------------


async def _resolve_wiki_links(
    blocks: list[Block],
    user_id: PydanticObjectId,
) -> list[PydanticObjectId]:
    """Extract ``[[wiki-links]]`` from block text and resolve to note IDs."""
    titles: set[str] = set()
    for block in blocks:
        titles.update(WIKI_LINK_RE.findall(block.text))
    if not titles:
        return []
    link_ids: list[PydanticObjectId] = []
    for title in titles:
        note = await Note.find_one(Note.user_id == user_id, Note.title == title)
        if note:
            link_ids.append(note.id)
    return link_ids


def _parse_explicit_links(
    raw_links: list[str],
    existing: list[PydanticObjectId],
) -> list[PydanticObjectId]:
    """Merge explicitly-provided string IDs into an existing link list."""
    merged = list(existing)
    for link_str in raw_links:
        try:
            oid = PydanticObjectId(link_str)
            if oid not in merged:
                merged.append(oid)
        except Exception:
            pass
    return merged


# ------------------------------------------------------------------
# CRUD
# ------------------------------------------------------------------


async def create_note(
    user_id: PydanticObjectId,
    data: NoteCreate,
) -> Note:
    """Create a new note for *user_id*."""
    blocks = [Block(type=b.type, text=b.text) for b in data.blocks]
    links = await _resolve_wiki_links(blocks, user_id)
    links = _parse_explicit_links(data.links, links)

    note = Note(
        user_id=user_id,
        title=data.title,
        blocks=blocks,
        tags=data.tags,
        links=links,
        pinned=False,
    )
    await note.insert()
    logger.info("Note created: %s for user %s", note.id, user_id)
    return note


async def get_notes(
    user_id: PydanticObjectId,
    q: str | None,
    tag: str | None,
    limit: int,
    offset: int,
) -> PaginatedNotes:
    """Return a paginated, optionally filtered list of the user's notes."""
    query = Note.find(Note.user_id == user_id)
    if q:
        query = Note.find(Note.user_id == user_id, {"$text": {"$search": q}})
    if tag:
        query = query.find(Note.tags == tag)  # array-contains semantics

    total = await query.count()
    notes = (
        await query.sort(-Note.updated_at).skip(offset).limit(limit).to_list()
    )
    items = [NoteResponse.model_validate(n) for n in notes]
    return PaginatedNotes(items=items, total=total, limit=limit, offset=offset)


async def get_note(
    user_id: PydanticObjectId,
    note_id: PydanticObjectId,
) -> Note:
    """Fetch a single note owned by *user_id*, or raise 404."""
    note = await Note.find_one(Note.id == note_id, Note.user_id == user_id)
    if not note:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Note not found",
        )
    return note


async def update_note(
    user_id: PydanticObjectId,
    note_id: PydanticObjectId,
    data: NoteUpdate,
) -> Note:
    """Partially update a note owned by *user_id*."""
    note = await get_note(user_id, note_id)
    update_data = data.model_dump(exclude_none=True)

    if "blocks" in update_data:
        blocks = [
            Block(type=b["type"], text=b["text"]) for b in update_data["blocks"]
        ]
        update_data["blocks"] = blocks
        update_data["links"] = await _resolve_wiki_links(blocks, user_id)
        # Merge explicit links when provided
        if data.links:
            update_data["links"] = _parse_explicit_links(
                data.links, update_data["links"]
            )

    update_data["updated_at"] = datetime.now(UTC)
    await note.set(update_data)
    logger.info("Note updated: %s", note_id)
    return note


async def delete_note(
    user_id: PydanticObjectId,
    note_id: PydanticObjectId,
) -> None:
    """Delete a note and clean up dangling links in other notes."""
    note = await get_note(user_id, note_id)

    # Remove this note's ID from every other note's links array
    await Note.find(
        Note.user_id == user_id, Note.links == note_id
    ).update_many({"$pull": {"links": note_id}})

    await note.delete()
    logger.info("Note deleted: %s", note_id)


# ------------------------------------------------------------------
# Backlinks & knowledge graph
# ------------------------------------------------------------------


async def get_backlinks(
    user_id: PydanticObjectId,
    note_id: PydanticObjectId,
) -> list[BacklinkResponse]:
    """Return notes that link *to* the given note."""
    notes = await Note.find(
        Note.user_id == user_id, Note.links == note_id
    ).to_list()
    return [BacklinkResponse(id=str(n.id), title=n.title) for n in notes]


async def build_graph(
    user_id: PydanticObjectId,
    active_note_id: PydanticObjectId | None,
) -> GraphResponse:
    """Build a full knowledge graph for the user's notes."""
    notes = await Note.find(Note.user_id == user_id).to_list()
    nodes = [GraphNode(id=str(n.id), title=n.title) for n in notes]
    edges: list[GraphEdge] = []
    for n in notes:
        for link_id in n.links:
            edges.append(GraphEdge(source=str(n.id), target=str(link_id)))
    return GraphResponse(nodes=nodes, edges=edges)


# ------------------------------------------------------------------
# Import / Export
# ------------------------------------------------------------------


async def import_notes(
    user_id: PydanticObjectId,
    markdown: str,
) -> ImportResponse:
    """Import notes from a markdown string split by ``#`` headers."""
    sections = re.split(r"\n#{1,2}\s+", markdown)
    imported = 0
    errors: list[str] = []

    for section in sections:
        section = section.strip()
        if not section:
            continue
        lines = section.split("\n", 1)
        title = lines[0].strip().lstrip("#").strip() or "Imported Note"
        body = lines[1].strip() if len(lines) > 1 else ""
        try:
            blocks = [Block(type="text", text=body)] if body else []
            note = Note(
                user_id=user_id,
                title=title,
                blocks=blocks,
                tags=[],
                links=[],
            )
            await note.insert()
            imported += 1
        except Exception as exc:
            errors.append(f"Failed to import '{title}': {exc}")
            logger.warning("Import error for '%s': %s", title, exc)

    logger.info("Imported %d notes for user %s", imported, user_id)
    return ImportResponse(imported=imported, errors=errors)


async def export_notes(
    user_id: PydanticObjectId,
) -> ExportResponse:
    """Export all of the user's notes as a single markdown document."""
    notes = await Note.find(Note.user_id == user_id).sort(-Note.updated_at).to_list()
    parts: list[str] = []

    for note in notes:
        md = f"# {note.title}\n\n"
        for block in note.blocks:
            if block.type == "heading":
                md += f"## {block.text}\n\n"
            elif block.type == "list":
                md += f"- {block.text}\n"
            elif block.type == "code":
                md += f"```\n{block.text}\n```\n\n"
            elif block.type == "quote":
                md += f"> {block.text}\n\n"
            else:
                md += f"{block.text}\n\n"
        if note.tags:
            md += f"\nTags: {', '.join(note.tags)}\n"
        parts.append(md)

    return ExportResponse(markdown="\n---\n\n".join(parts))
