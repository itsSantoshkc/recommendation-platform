# Recommendation Service

FastAPI microservice that recommends jobs to users based on their resume using sentence transformers, pgvector, and RabbitMQ message queues.

## Overview

The service parses resumes (PDF or raw text), generates sentence-transformer embeddings, stores them in PostgreSQL with pgvector, and recommends jobs by computing cosine similarity between resume and job embeddings. All embedding generation runs in background tasks, and job/resume processing is handled via RabbitMQ message queues.

## Architecture

```
recommendation-service/
├── app/
│   ├── main.py              # FastAPI app, CORS, lifespan (starts MQ workers)
│   ├── db/
│   │   └── session.py       # SQLAlchemy engine + pgvector extension setup
│   ├── models/
│   │   ├── base.py          # Declarative base
│   │   └── resume.py        # Resume, JobEmbedding, Recommendation models
│   ├── schemas/             # Pydantic request/response schemas
│   ├── routers/
│   │   ├── resumes.py       # Resume upload/create + background embedding task
│   │   ├── jobs.py          # Job tokenize + embedding (background task)
│   │   └── recommendations.py # Job recommendations via pgvector similarity
│   ├── services/
│   │   ├── embedding.py     # SentenceTransformer encode + cosine similarity
│   │   ├── tokenizer.py     # Job description tokenization
│   │   ├── resume_parser.py # PDF text extraction + heuristic field extraction
│   │   ├── resume_sync.py   # Sync parsed resume to resume-service
│   │   └── message_queue.py # RabbitMQ publish/consume
│   └── workers/
│       └── consumer.py      # Background workers for resume & job queue processing
├── Dockerfile
├── .env
└── pyproject.toml
```

## Features

| Feature | Description |
|---------|-------------|
| **Resume parsing** | Accepts PDF uploads or raw text; extracts skills, experience, education via heuristics |
| **Sentence Transformers** | Uses `all-MiniLM-L6-v2` to generate 384-dim embeddings |
| **pgvector** | Stores embeddings as `Vector(384)` in PostgreSQL; uses `<=>` cosine distance operator |
| **Background tasks** | Embedding generation runs via FastAPI `BackgroundTasks` (non-blocking API responses) |
| **Message queue** | RabbitMQ queues (`resume.processing`, `job.processing`) with producer + consumer workers |
| **Resume-service sync** | Parsed resume data POSTed to `resume-service:3003/api/resumes/` |
| **Recommendations** | Top-K job recommendations by cosine similarity between resume and job embeddings |

## API Endpoints

### Resumes
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/resumes/upload` | Upload PDF resume; extracts text, syncs to resume-service, generates embedding in background |
| `POST` | `/resumes/` | Create resume from raw text; generates embedding in background |
| `GET` | `/resumes/{user_id}` | List all resumes for a user |

### Jobs
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/jobs/tokenize` | Tokenize a job description into lowercase alphanumeric tokens |
| `POST` | `/jobs/embedding` | Create job embedding record; embedding generated in background |
| `GET` | `/jobs/{job_id}/embedding` | Get cached job embedding |

### Recommendations
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/recommendations/` | Get top-K job recommendations for a user (pgvector similarity) |
| `GET` | `/recommendations/{user_id}` | Get previously stored recommendations |
| `DELETE` | `/recommendations/{user_id}` | Clear stored recommendations |

### Health
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Health check |

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | `postgresql://recommendation_service:recommendation_service@localhost:5432/recommendation_service` | PostgreSQL connection string |
| `RABBITMQ_URL` | `amqp://guest:guest@localhost:5672/` | RabbitMQ connection string |
| `RABBITMQ_QUEUE_RESUME` | `resume.processing` | Resume processing queue name |
| `RABBITMQ_QUEUE_JOB` | `job.processing` | Job processing queue name |
| `SENTENCE_TRANSFORMER_MODEL` | `all-MiniLM-L6-v2` | Sentence transformer model name |
| `RESUME_SERVICE_URL` | `http://localhost:3003` | Resume-service base URL for syncing |
| `PORT` | `3006` | Service port |

## Database Tables

- `resume` — stores parsed resume text, skills, experience, education, and pgvector embedding
- `job_embedding` — caches job description tokens and pgvector embedding
- `recommendation` — stores recommendation results (user_id, job_id, score)

## Running Locally

```bash
cd recommendation-service
uv sync
uv run uvicorn app.main:app --reload --port 3006
```

## Running with Docker

The service is included in the root `docker-compose.yml` with:
- `rabbitmq` (ports 5672, 15672)
- `recommendation-db` (pgvector/pgvector:pg17)
- `recommendation-service` (port 3006)

```bash
docker-compose up -d
```

## Data Flow

1. User uploads PDF resume → `POST /resumes/upload`
2. Text extracted via `pdfplumber`; skills/experience/education parsed heuristically
3. Resume stored in DB with `embedding=None`
4. Parsed data synced to resume-service (`POST /api/resumes/`)
5. Embedding generated in **background task** via sentence transformer
6. Message published to RabbitMQ `resume.processing` queue
7. Background worker consumes queue, re-computes/updates embedding
8. User requests recommendations → `POST /recommendations/`
9. pgvector computes cosine similarity between resume and all job embeddings
10. Top-K jobs returned as recommendations

## Navigation for Other Agents

- **Entry point**: `app/main.py`
- **DB models**: `app/models/resume.py` (Resume, JobEmbedding, Recommendation)
- **DB session**: `app/db/session.py` (init_db enables pgvector extension)
- **API routes**: `app/routers/{resumes,jobs,recommendations}.py`
- **Core services**: `app/services/{embedding,tokenizer,resume_parser,resume_sync,message_queue}.py`
- **Background workers**: `app/workers/consumer.py`
- **Config**: `.env`, `pyproject.toml`, `Dockerfile`
