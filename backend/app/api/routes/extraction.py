import asyncio
import logging
from pathlib import Path
from tempfile import TemporaryDirectory
from time import perf_counter

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from google.genai.errors import APIError

from app.ai.gemini import InvalidGeminiAnswerResponse
from app.schemas.extraction import ExtractionResult
from app.services.extraction_service import ExtractionService
from app.api.dependencies import get_extraction_service


logger = logging.getLogger("uvicorn.error")

router = APIRouter(
    prefix="/extraction",
    tags=["Extraction"],
)


@router.post(
    "/",
    response_model=ExtractionResult,
)
async def extract_documents(
    question_paper: UploadFile = File(...),
    answer_sheet: UploadFile = File(...),
    extraction_service: ExtractionService = Depends(
        get_extraction_service
    ),
):
    started_at = perf_counter()
    logger.info("Extraction: uploads received")
    with TemporaryDirectory() as temp_dir:
        temp_path = Path(temp_dir)

        question_paper_path = (
            temp_path / question_paper.filename
        )

        answer_sheet_path = (
            temp_path / answer_sheet.filename
        )

        question_paper_path.write_bytes(
            await question_paper.read()
        )

        answer_sheet_path.write_bytes(
            await answer_sheet.read()
        )

        question_output_dir = (
            temp_path / "question_pages"
        )

        answer_output_dir = (
            temp_path / "answer_pages"
        )

        try:
            async with asyncio.timeout(120):
                logger.info("Extraction: questions started")
                question_result = await extraction_service.extract_questions(
                    file_path=question_paper_path,
                    mime_type=question_paper.content_type,
                    output_dir=question_output_dir,
                )
                logger.info("Extraction: answers started")
                answers = await extraction_service.extract_answers(
                    file_path=answer_sheet_path,
                    mime_type=answer_sheet.content_type,
                    output_dir=answer_output_dir,
                )
        except InvalidGeminiAnswerResponse as error:
            raise HTTPException(
                status_code=502,
                detail=f"Gemini returned unreadable answer data for page {error.page_number}. Try again.",
            ) from None
        except TimeoutError as error:
            logger.warning("Assessment extraction timed out")
            raise HTTPException(
                status_code=504,
                detail="Extraction timed out. Try again or upload shorter documents.",
            ) from error
        except APIError as error:
            logger.warning("Gemini extraction failed with status %s", error.code)
            if error.code in (429, 503):
                raise HTTPException(
                    status_code=503,
                    detail="Gemini is temporarily unavailable. Try again in a few minutes.",
                ) from error
            raise HTTPException(
                status_code=502,
                detail="Gemini could not process the extraction request.",
            ) from error

        logger.info(
            "Extraction: completed, questions=%d answers=%d elapsed=%.1fs",
            len(question_result.questions),
            len(answers),
            perf_counter() - started_at,
        )
        return ExtractionResult(
            questions=question_result.questions,
            answers=answers,
        )
