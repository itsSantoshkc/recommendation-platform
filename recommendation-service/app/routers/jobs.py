from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import SessionLocal, get_db
from app.models.resume import JobEmbedding
from app.schemas import (
    JobEmbeddingCreate,
    JobEmbeddingResponse,
    TokenizeRequest,
    TokenizeResponse,
)
from app.services.message_queue import publish_job_processing
from app.services.tokenizer import tokenize_job_description
from app.services.embedding import encode_text

router = APIRouter(prefix="/jobs", tags=["jobs"])


def _generate_job_embedding_background(job_id: str, title: str, description: str, tokens: list[str]) -> None:
    """Background task: generate embedding for a job description and update the record."""
    db = SessionLocal()
    try:
        embedding = encode_text(description)
        job_emb = db.get(JobEmbedding, job_id)
        if job_emb is not None:
            job_emb.embedding = embedding
            db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


@router.post(
    "/tokenize",
    response_model=TokenizeResponse,
)
def tokenize_job(payload: TokenizeRequest) -> TokenizeResponse:
    """Tokenize a job description into lowercase alphanumeric tokens."""
    result = tokenize_job_description(payload.text)
    return TokenizeResponse(
        tokens=result["tokens"],
        token_count=result["token_count"],
    )


@router.post(
    "/embedding",
    response_model=JobEmbeddingResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_job_embedding(
    background_tasks: BackgroundTasks,
    payload: JobEmbeddingCreate,
    db: Session = Depends(get_db),
) -> JobEmbedding:
    """Create a cached embedding for a job description (embedding generated in background)."""
    existing = db.get(JobEmbedding, payload.job_id)
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Job embedding already exists.",
        )

    tokens = tokenize_job_description(payload.text)["tokens"]

    job_emb = JobEmbedding(
        job_id=payload.job_id,
        title=payload.title,
        description=payload.description,
        tokens=tokens,
        embedding=None,
    )
    db.add(job_emb)
    db.commit()
    db.refresh(job_emb)

    # Schedule embedding generation as a background task
    background_tasks.add_task(
        _generate_job_embedding_background,
        payload.job_id,
        payload.title,
        payload.description,
        tokens,
    )

    publish_job_processing(
        {
            "job_id": payload.job_id,
            "title": payload.title,
            "description": payload.description,
            "tokens": tokens,
        }
    )

    return job_emb


@router.get("/{job_id}/embedding", response_model=JobEmbeddingResponse)
def get_job_embedding(
    job_id: str,
    db: Session = Depends(get_db),
) -> JobEmbedding:
    """Retrieve a cached job embedding by job ID."""
    job_emb = db.get(JobEmbedding, job_id)
    if job_emb is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job embedding not found.",
        )
    return job_emb
