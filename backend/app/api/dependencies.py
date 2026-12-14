from functools import lru_cache

from app.ai.gemini import GeminiService
from app.core.config import get_settings
from app.services.extraction_service import ExtractionService


@lru_cache
def get_gemini_service() -> GeminiService:
    settings = get_settings()

    return GeminiService(
        api_key=settings.gemini_api_key,
        model=settings.gemini_model,
    )


def get_extraction_service() -> ExtractionService:
    return ExtractionService(
        gemini_service=get_gemini_service(),
    )
