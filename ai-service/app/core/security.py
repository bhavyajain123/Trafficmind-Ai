import secrets

from fastapi import HTTPException, Security
from fastapi.security import APIKeyHeader

from app.config import settings

api_key_header = APIKeyHeader(name="X-API-KEY", auto_error=False)


async def verify_api_key(api_key: str = Security(api_key_header)):
    if settings.DEBUG and not settings.API_KEY:
        return True

    expected_key = getattr(settings, "API_KEY", "")

    if not api_key or not expected_key:
        raise HTTPException(status_code=401, detail="API authentication required")

    if not secrets.compare_digest(api_key, expected_key):
        raise HTTPException(status_code=403, detail="Invalid API key")
    return True
