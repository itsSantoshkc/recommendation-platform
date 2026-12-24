from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.resume import Resume, JobEmbedding, Recommendation
from app.schemas import RecommendRequest, RecommendResponse, RecommendationItem

router = APIRouter(prefix="/recommendations", tags=["recommendations"])


@router.post("/", response_model=RecommendResponse)
def recommend_jobs(
    payload: RecommendRequest,
    db: Session = Depends(get_db),
) -> RecommendResponse:
    """Recommend jobs for a user based on resume embedding similarity using pgvector."""
    resume = db.execute(
        select(Resume).where(Resume.user_id == payload.user_id).order_by(Resume.updated_at.desc())
    ).scalars().first()

    if resume is None or resume.embedding is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No resume with embedding found for this user.",
        )

    # Use pgvector cosine distance for efficient similarity search at the DB level
    job_embs = db.execute(
        select(JobEmbedding).order_by(JobEmbedding.embedding.op("<=>")(resume.embedding)).limit(payload.top_k)
    ).scalars().all()

    if not job_embs:
        return RecommendResponse(
            user_id=payload.user_id,
            recommendations=[],
        )

    # pgvector <=> returns cosine distance (0 = identical, 2 = opposite); convert to similarity
    recommendations: list[RecommendationItem] = []
    for je in job_embs:
        # cosine_distance <=> is in [0, 2], similarity = 1 - distance
        score = 1.0 - float(je.embedding.op("<=>")(resume.embedding))
        # Persist recommendation
        existing = db.execute(
            select(Recommendation).where(
                Recommendation.user_id == payload.user_id,
                Recommendation.job_id == je.job_id,
            )
        ).scalars().first()
        if existing is None:
            rec = Recommendation(
                user_id=payload.user_id,
                job_id=je.job_id,
                score=score,
            )
            db.add(rec)

        recommendations.append(
            RecommendationItem(
                job_id=je.job_id,
                title=je.title,
                description=je.description,
                score=score,
                tokens=je.tokens or [],
            )
        )

    db.commit()

    return RecommendResponse(
        user_id=payload.user_id,
        recommendations=recommendations,
    )


@router.get("/{user_id}", response_model=list[RecommendationItem])
def get_stored_recommendations(
    user_id: str,
    db: Session = Depends(get_db),
) -> list[RecommendationItem]:
    """Get previously stored recommendations for a user."""
    recs = db.execute(
        select(Recommendation).where(Recommendation.user_id == user_id).order_by(Recommendation.created_at.desc())
    ).scalars().all()

    if not recs:
        return []

    job_ids = [r.job_id for r in recs]
    job_embs = db.execute(
        select(JobEmbedding).where(JobEmbedding.job_id.in_(job_ids))
    ).scalars().all()
    job_map = {je.job_id: je for je in job_embs}

    items: list[RecommendationItem] = []
    for r in recs:
        je = job_map.get(r.job_id)
        if je is None:
            continue
        items.append(
            RecommendationItem(
                job_id=je.job_id,
                title=je.title,
                description=je.description,
                score=r.score,
                tokens=je.tokens or [],
            )
        )

    return items


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def clear_recommendations(
    user_id: str,
    db: Session = Depends(get_db),
) -> None:
    """Clear all stored recommendations for a user."""
    from sqlalchemy import delete

    db.execute(
        delete(Recommendation).where(Recommendation.user_id == user_id)
    )
    db.commit()
