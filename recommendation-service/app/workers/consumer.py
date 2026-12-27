import json
import logging
from sqlalchemy.orm import Session

from app.db.session import SessionLocal
from app.models.resume import Resume, JobEmbedding
from app.services.message_queue import consume_resume_processing, consume_job_processing
from app.services.embedding import encode_text
from app.services.tokenizer import tokenize_job_description
from app.services.resume_parser import parse_resume_text

logger = logging.getLogger(__name__)


def handle_resume_processing(payload: dict) -> None:
    """Background worker: process a resume message from the queue."""
    db: Session = SessionLocal()
    try:
        resume_id = payload.get("resume_id")
        raw_text = payload.get("raw_text", "")

        resume = db.get(Resume, resume_id)
        if resume is None:
            logger.warning("Resume %s not found for processing", resume_id)
            return

        parsed = parse_resume_text(raw_text)
        embedding = encode_text(parsed["raw_text"])

        resume.raw_text = parsed["raw_text"]
        resume.skills = parsed["skills"]
        resume.experience = parsed["experience"]
        resume.education = parsed["education"]
        resume.embedding = embedding

        db.commit()
        logger.info("Processed resume %s", resume_id)
    except Exception:
        logger.exception("Failed to process resume %s", payload.get("resume_id"))
        db.rollback()
        raise
    finally:
        db.close()


def handle_job_processing(payload: dict) -> None:
    """Background worker: process a job message from the queue."""
    db: Session = SessionLocal()
    try:
        job_id = payload.get("job_id")
        title = payload.get("title", "")
        description = payload.get("description", "")
        tokens = payload.get("tokens", [])

        existing = db.get(JobEmbedding, job_id)
        if existing is None:
            job_emb = JobEmbedding(
                job_id=job_id,
                title=title,
                description=description,
                tokens=tokens,
                embedding=encode_text(description),
            )
            db.add(job_emb)
        else:
            existing.title = title
            existing.description = description
            existing.tokens = tokens
            existing.embedding = encode_text(description)

        db.commit()
        logger.info("Processed job %s", job_id)
    except Exception:
        logger.exception("Failed to process job %s", payload.get("job_id"))
        db.rollback()
        raise
    finally:
        db.close()


def start_resume_worker() -> None:
    """Start the resume processing consumer (blocking)."""
    consume_resume_processing(handle_resume_processing)


def start_job_worker() -> None:
    """Start the job processing consumer (blocking)."""
    consume_job_processing(handle_job_processing)
