import io
from typing import Optional

import pdfplumber


def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract plain text from a PDF file given its bytes."""
    text_parts: list[str] = []
    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                text_parts.append(page_text)
    return "\n".join(text_parts)


def extract_skills(text: str) -> list[str]:
    """Heuristic skill extraction from resume text."""
    common_skills = [
        "python", "javascript", "typescript", "java", "c++", "c#", "go", "rust",
        "sql", "postgresql", "mysql", "mongodb", "redis", "elasticsearch",
        "fastapi", "django", "flask", "react", "vue", "angular", "node.js",
        "aws", "azure", "gcp", "docker", "kubernetes", "terraform",
        "git", "linux", "ci/cd", "jenkins", "github actions",
        "machine learning", "deep learning", "nlp", "computer vision",
        "data analysis", "data science", "pandas", "numpy", "tensorflow", "pytorch",
    ]
    text_lower = text.lower()
    found = [skill for skill in common_skills if skill in text_lower]
    return sorted(set(found))


def extract_experience(text: str) -> Optional[str]:
    """Heuristic experience extraction (years)."""
    match = re.search(r"(\d+)\s*(?:\+?\s*)?years?", text, re.IGNORECASE)
    if match:
        return f"{match.group(1)} years"
    return None


def extract_education(text: str) -> Optional[str]:
    """Heuristic education extraction."""
    degrees = ["bachelor", "master", "phd", "b.s.", "m.s.", "b.tech", "m.tech", "mba"]
    text_lower = text.lower()
    for degree in degrees:
        if degree in text_lower:
            return degree
    return None


import re


def parse_resume_text(text: str) -> dict:
    """Parse raw resume text into structured fields."""
    return {
        "raw_text": text,
        "skills": extract_skills(text),
        "experience": extract_experience(text),
        "education": extract_education(text),
    }
