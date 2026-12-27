from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class ResumeBase(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    user_id: str = Field(..., min_length=1, max_length=36)
    raw_text: str = Field(..., min_length=1)
    skills: list[str] = Field(default_factory=list)
    experience: str | None = Field(default=None, max_length=200)
    education: str | None = Field(default=None, max_length=200)
    file_path: str | None = Field(default=None, max_length=500)


class ResumeCreate(ResumeBase):
    """Payload for creating/updating a resume."""


class ResumeResponse(ResumeBase):
    """Response schema serialized from a SQLAlchemy Resume instance."""

    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    id: str
    embedding: list[float] | None = None
    created_at: datetime
    updated_at: datetime


class JobEmbeddingBase(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    job_id: str = Field(..., min_length=1, max_length=36)
    title: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., min_length=1)
    tokens: list[str] = Field(default_factory=list)


class JobEmbeddingCreate(JobEmbeddingBase):
    """Payload for creating/updating a job embedding."""


class JobEmbeddingResponse(JobEmbeddingBase):
    """Response schema serialized from a SQLAlchemy JobEmbedding instance."""

    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    id: str
    embedding: list[float]
    created_at: datetime
    updated_at: datetime


class RecommendationBase(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    user_id: str = Field(..., min_length=1, max_length=36)
    job_id: str = Field(..., min_length=1, max_length=36)
    score: float = Field(..., ge=0.0, le=1.0)


class RecommendationResponse(RecommendationBase):
    """Response schema serialized from a SQLAlchemy Recommendation instance."""

    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    id: str
    created_at: datetime


class TokenizeRequest(BaseModel):
    """Request to tokenize a job description."""

    text: str = Field(..., min_length=1)


class TokenizeResponse(BaseModel):
    """Response containing tokenized text."""

    tokens: list[str]
    token_count: int


class RecommendRequest(BaseModel):
    """Request to get job recommendations for a user."""

    user_id: str = Field(..., min_length=1, max_length=36)
    top_k: int = Field(default=10, ge=1, le=100)


class RecommendationItem(BaseModel):
    """A single recommended job with similarity score."""

    job_id: str
    title: str
    description: str
    score: float
    tokens: list[str]


class RecommendResponse(BaseModel):
    """Response containing recommended jobs."""

    user_id: str
    recommendations: list[RecommendationItem]
