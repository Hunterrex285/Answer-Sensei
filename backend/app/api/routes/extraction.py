from pathlib import Path
from tempfile import TemporaryDirectory

from fastapi import APIRouter, Depends, File, UploadFile

from app.schemas.extraction import ExtractionResult
from app.services.extraction_service import ExtractionService
from app.api.dependencies import get_extraction_service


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

        question_result = (
            extraction_service.extract_questions(
                file_path=question_paper_path,
                mime_type=question_paper.content_type,
                output_dir=question_output_dir,
            )
        )

        answers = extraction_service.extract_answers(
            file_path=answer_sheet_path,
            mime_type=answer_sheet.content_type,
            output_dir=answer_output_dir,
        )

        return ExtractionResult(
            questions=question_result.questions,
            answers=answers,
        )