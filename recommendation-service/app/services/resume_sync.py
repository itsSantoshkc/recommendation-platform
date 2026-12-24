import logging
from typing import Any

import httpx

RESUME_SERVICE_URL = "http://localhost:3003"


def get_resume_service_url() -> str:
    import os

    return os.getenv("RESUME_SERVICE_URL", RESUME_SERVICE_URL)


async def sync_resume_to_resume_service(
    user_id: str,
    title: str,
    data: dict[str, Any],
) -> dict[str, Any] | None:
    """POST parsed resume data to the resume-service."""
    url = f"{get_resume_service_url()}/api/resumes/"
    payload = {
        "userId": user_id,
        "title": title,
        "data": data,
    }
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(url, json=payload)
            response.raise_for_status()
            return response.json()
    except httpx.HTTPError as exc:
        logging.warning("Failed to sync resume to resume-service: %s", exc)
        return None
