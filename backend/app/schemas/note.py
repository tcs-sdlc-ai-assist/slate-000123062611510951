"""Note request / response schemas for Slate."""

from typing import Annotated, Literal

from pydantic import BaseModel, BeforeValidator, ConfigDict, Field, field_validator

ObjectIdStr = Annotated[str, BeforeValidator(lambda v: str(v))]


# ------------------------------------------------------------------
# Embedded block
# ------------------------------------------------------------------

class BlockSchema(BaseModel):
    """A single content block inside a note."""

    type: Literal["text", "heading", "list", "code", "quote"]
    text: str = ""


# ------------------------------------------------------------------
# Create / Update
# ------------------------------------------------------------------

class NoteCreate(BaseModel):
    """Payload for POST /api/notes."""

    title: str = Field(default="Untitled", max_length=256)
    blocks: list[BlockSchema] = Field(default_factory=list)
    tags: list[str] = Field(default_factory=list)
    links: list[str] = Field(default_factory=list)  # string IDs from frontend


class NoteUpdate(BaseModel):
    """Payload for PATCH /api/notes/{id}."""

    title: str | None = None
    blocks: list[BlockSchema] | None = None
    tags: list[str] | None = None
    links: list[str] | None = None
    pinned: bool | None = None


# ------------------------------------------------------------------
# Responses
# ------------------------------------------------------------------

class NoteResponse(BaseModel):
    """Full note representation returned to the client."""

    model_config = ConfigDict(from_attributes=True)

    id: ObjectIdStr
    user_id: ObjectIdStr
    title: str
    blocks: list[BlockSchema]
    tags: list[str]
    links: list[ObjectIdStr]
    pinned: bool
    updated_at: str  # ISO-8601 format
    created_at: str  # ISO-8601 format

    @field_validator("updated_at", "created_at", mode="before")
    @classmethod
    def _serialize_datetime(cls, v: object) -> str:
        """Convert datetime objects to ISO-8601 strings."""
        if hasattr(v, "isoformat"):
            return v.isoformat()
        return str(v)


class PaginatedNotes(BaseModel):
    """Paginated list of notes."""

    items: list[NoteResponse]
    total: int
    limit: int
    offset: int


class BacklinkResponse(BaseModel):
    """Minimal note stub used for backlink listings."""

    model_config = ConfigDict(from_attributes=True)

    id: ObjectIdStr
    title: str


# ------------------------------------------------------------------
# Knowledge graph
# ------------------------------------------------------------------

class GraphNode(BaseModel):
    """A node in the knowledge graph."""

    id: str
    title: str


class GraphEdge(BaseModel):
    """A directed edge in the knowledge graph."""

    source: str
    target: str


class GraphResponse(BaseModel):
    """Full knowledge graph for the current user."""

    nodes: list[GraphNode]
    edges: list[GraphEdge]


# ------------------------------------------------------------------
# Import / Export
# ------------------------------------------------------------------

class ImportRequest(BaseModel):
    """Payload for POST /api/notes/import."""

    markdown: str


class ImportResponse(BaseModel):
    """Result of a markdown import operation."""

    imported: int
    errors: list[str] = Field(default_factory=list)


class ExportResponse(BaseModel):
    """Result of a markdown export operation."""

    markdown: str
