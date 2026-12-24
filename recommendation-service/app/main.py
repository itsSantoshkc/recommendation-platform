from contextlib import asynccontextmanager
import logging
import threading

import uvicorn
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

from app.db.session import init_db
from app.routers.resumes import router as resumes_router
from app.routers.jobs import router as jobs_router
from app.routers.recommendations import router as recommendations_router
from app.workers.consumer import start_resume_worker, start_job_worker

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize database and start background message queue workers."""
    init_db()

    resume_thread = threading.Thread(target=start_resume_worker, daemon=True)
    job_thread = threading.Thread(target=start_job_worker, daemon=True)
    resume_thread.start()
    job_thread.start()

    logger.info("Recommendation service started with message queue workers")

    yield

    logger.info("Recommendation service shutting down")


app = FastAPI(
    title="Recommendation Service",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

app.include_router(resumes_router)
app.include_router(jobs_router)
app.include_router(recommendations_router)


@app.get("/health", tags=["health"])
def health_check() -> dict[str, str]:
    return {"status": "ok", "service": "recommendation-service"}


if __name__ == "__main__":
    uvicorn.run("app.main:app", host="127.0.0.1", port=3006, reload=True)
