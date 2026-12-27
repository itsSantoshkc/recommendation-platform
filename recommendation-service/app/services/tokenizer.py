import re


def tokenize(text: str) -> list[str]:
    """Tokenize a job description into lowercase alphanumeric tokens."""
    if not text:
        return []
    text = text.lower()
    tokens = re.findall(r"[a-z0-9]+", text)
    return tokens


def tokenize_job_description(text: str) -> dict:
    """Tokenize a job description and return tokens with count."""
    tokens = tokenize(text)
    return {
        "tokens": tokens,
        "token_count": len(tokens),
    }
