from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class ProfileBase(BaseModel):
    first_name: str = Field(..., min_length=1, max_length=100)
    last_name: str = Field(..., min_length=1, max_length=100)
    address: str | None = Field(default=None)
    phone: str | None = Field(default=None, max_length=20)


class ProfileCreate(ProfileBase):
    """Payload for creating a new profile."""

    user_id: str = Field(..., min_length=1, max_length=36)


class ProfileUpdate(BaseModel):
    """Payload for partial updates (PATCH); all fields optional."""

    first_name: str | None = Field(default=None, min_length=1, max_length=100)
    last_name: str | None = Field(default=None, min_length=1, max_length=100)
    address: str | None = Field(default=None)
    phone: str | None = Field(default=None, max_length=20)


class ProfileResponse(ProfileBase):
    """Response schema serialized from a SQLAlchemy Profile instance."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime
