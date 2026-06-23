from datetime import UTC, datetime
from typing import Annotated, Literal

from beanie import Document, Indexed, PydanticObjectId
from pydantic import BaseModel, Field, field_validator


class Block(BaseModel):
    """Embedded content block inside a Note."""

    type: Literal["text", "heading", "list", "code", "quote"]
    text: str = ""


class Note(Document):
    """A user-owned note composed of ordered blocks."""

    user_id: Annotated[PydanticObjectId, Indexed()]
    title: str = Field(default="Untitled", max_length=256)
    blocks: list[Block] = Field(default_factory=list)
    tags: list[str] = Field(default_factory=list)
    links: list[PydanticObjectId] = Field(default_factory=list)
    pinned: bool = False
    updated_at: Annotated[datetime, Indexed()] = Field(
        default_factory=lambda: datetime.now(UTC),
    )
    created_at: datetime = Field(default_factory=lambda: datetime.now(UTC))

    # ------------------------------------------------------------------
    # Validators
    # ------------------------------------------------------------------
    @field_validator("tags")
    @classmethod
    def _cap_tags_length(cls, v: list[str]) -> list[str]:
        """Enforce a maximum of 10 tags per note."""
        if len(v) > 10:
            raise ValueError("A note may have at most 10 tags")
        return v

    class Settings:
        name = "notes"
        indexes = [
            [("user_id", 1), ("updated_at", -1)],  # compound: user's recent notes
            [("links", 1)],  # array index for backlink look-ups
        ]
