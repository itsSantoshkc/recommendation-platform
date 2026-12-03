from datetime import date, datetime
from pydantic import BaseModel, ConfigDict, Field


class JobBase(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    title: str = Field(..., min_length=1, max_length=200)
    experience: str = Field(..., min_length=1, max_length=50)
    job_type: str = Field(
        ...,
        alias="jobType",
        min_length=1,
        max_length=50,
    )
    location: str = Field(..., min_length=1, max_length=200)
    number_of_vacancies: int = Field(
        ...,
        alias="numberOfVacancies",
        ge=1,
    )
    educational_qualification: str = Field(
        ...,
        alias="educationalQualification",
        min_length=1,
        max_length=150,
    )
    skills: list[str] = Field(default_factory=list)
    description: str = Field(..., min_length=1)
    application_deadline: date = Field(
        ...,
        alias="applicationDeadline",
    )
    salary: str = Field(..., min_length=1, max_length=100)
    company_id: str = Field(..., min_length=1, max_length=36)


class JobCreate(JobBase):
    """Payload for creating a new job."""


class JobUpdate(BaseModel):
    """Payload for partial updates (PATCH); all fields optional."""

    model_config = ConfigDict(populate_by_name=True)

    title: str | None = Field(default=None, min_length=1, max_length=200)
    experience: str | None = Field(default=None, min_length=1, max_length=50)
    job_type: str | None = Field(
        default=None,
        alias="jobType",
        min_length=1,
        max_length=50,
    )
    location: str | None = Field(default=None, min_length=1, max_length=200)
    number_of_vacancies: int | None = Field(
        default=None,
        alias="numberOfVacancies",
        ge=1,
    )
    educational_qualification: str | None = Field(
        default=None,
        alias="educationalQualification",
        min_length=1,
        max_length=150,
    )
    skills: list[str] | None = Field(default=None)
    description: str | None = Field(default=None, min_length=1)
    application_deadline: date | None = Field(
        default=None,
        alias="applicationDeadline",
    )
    salary: str | None = Field(default=None, min_length=1, max_length=100)


class JobResponse(JobBase):
    """Response schema serialized from a SQLAlchemy Job instance."""

    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True,
    )

    id: str
    created_at: datetime
    updated_at: datetime
