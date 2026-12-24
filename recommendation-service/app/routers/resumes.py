from fastapi import APIRouter, BackgroundTasks, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.db.session import SessionLocal, get_db
from app.models.resume import Resume
from app.schemas import ResumeCreate, ResumeResponse
from app.services.message_queue import publish_resume_processing
from app.services.resume_parser import extract_text_from_pdf, parse_resume_text
from app.services.embedding import encode_text
from app.services.resume_sync import sync_resume_to_resume_service

router = APIRouter(prefix="/resumes", tags=["resumes"])


def _generate_resume_embedding_background(resume_id: str, raw_text: str) -> None:
    """Background task: generate embedding for a resume and update the record."""
    db = SessionLocal()
    try:
        embedding = encode_text(raw_text)
        resume = db.get(Resume, resume_id)
        if resume is not None:
            resume.embedding = embedding
            db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


@router.post(
    "/upload",
    response_model=ResumeResponse,
    status_code=status.HTTP_201_CREATED,
)
async def upload_resume(
    background_tasks: BackgroundTasks,
    user_id: str,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
) -> Resume:
    """Upload a resume PDF, extract text, store locally, and generate embedding in background."""
    contents = await file.read()

    if file.content_type != "application/pdf" and not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF files are supported.",
        )

    raw_text = extract_text_from_pdf(contents)
    if not raw_text.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No text could be extracted from the PDF.",
        )

    parsed = parse_resume_text(raw_text)

    resume = Resume(
        user_id=user_id,
        raw_text=parsed["raw_text"],
        skills=parsed["skills"],
        experience=parsed["experience"],
        education=parsed["education"],
        file_path=file.filename,
        embedding=None,
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)

    # Sync parsed details to the resume-service
    sync_data = {
        "raw_text": parsed["raw_text"],
        "skills": parsed["skills"],
        "experience": parsed["experience"],
        "education": parsed["education"],
        "file_name": file.filename,
        "file_path": file.filename,
    }
    await sync_resume_to_resume_service(
        user_id=user_id,
        title=f"Resume - {file.filename or 'Untitled'}",
        data=sync_data,
    )

    # Schedule embedding generation as a background task
    background_tasks.add_task(
        _generate_resume_embedding_background,
        resume.id,
        parsed["raw_text"],
    )

    publish_resume_processing(
        {
            "resume_id": resume.id,
            "user_id": user_id,
            "raw_text": parsed["raw_text"],
        }
    )

    return resume


@router.post(
    "/",
    response_model=ResumeResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_resume_from_text(
    background_tasks: BackgroundTasks,
    payload: ResumeCreate,
    db: Session = Depends(get_db),
) -> Resume:
    """Create a resume from raw text and generate embedding in background."""
    parsed = parse_resume_text(payload.raw_text)

    resume = Resume(
        user_id=payload.user_id,
        raw_text=parsed["raw_text"],
        skills=parsed["skills"],
        experience=parsed["experience"],
        education=parsed["education"],
        embedding=None,
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)

    # Sync parsed details to the resume-service
    sync_data = {
        "raw_text": parsed["raw_text"],
        "skills": parsed["skills"],
        "experience": parsed["experience"],
        "education": parsed["education"],
    }
    await sync_resume_to_resume_service(
        user_id=payload.user_id,
        title="Resume from text",
        data=sync_data,
    )

    # Schedule embedding generation as a background task
    background_tasks.add_task(
        _generate_resume_embedding_background,
        resume.id,
        parsed["raw_text"],
    )

    publish_resume_processing(
        {
            "resume_id": resume.id,
            "user_id": payload.user_id,
            "raw_text": parsed["raw_text"],
        }
    )

    return resume


@router.get("/{user_id}", response_model=list[ResumeResponse])
def list_resumes(
    user_id: str,
    db: Session = Depends(get_db),
) -> list[Resume]:
    """List all resumes for a given user."""
    stmt = __import__("sqlalchemy").select(Resume).where(Resume.user_id == user_id)
    return list(db.execute(stmt).scalars().all())
