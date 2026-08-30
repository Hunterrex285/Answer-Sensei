from app.schemas.extraction import AnswerRegion
from app.schemas.extraction import Answer
from app.ai.gemini import GeminiService
from app.schemas.extraction import BoundingBox
from pathlib import Path

from app.schemas.extraction import ExtractionResult, Question
from app.services.document import normalize_document


def normalize_box(box: list[int]) -> BoundingBox:
    ymin, xmin, ymax, xmax = box

    return BoundingBox(
        x=xmin / 1000,
        y=ymin / 1000,
        width=(xmax - xmin) / 1000,
        height=(ymax - ymin) / 1000,
    )

class ExtractionService:

    def __init__(self, gemini_service: GeminiService):
        self.gemini_service = gemini_service

    def extract_questions(
    self,
    file_path: str | Path,
    mime_type: str,
    output_dir: str | Path,
) -> ExtractionResult:

        page_paths = normalize_document(
            file_path=file_path,
            mime_type=mime_type,
            output_dir=output_dir,
        )

        questions: list[Question] = []

        for page_number, page_path in enumerate(page_paths, start=1):
            result = self.gemini_service.extract_questions_from_page(
                image_path=str(page_path),
            )

            for index, item in enumerate(result.questions, start=1):
                questions.append(
                    Question(
                        id=f"q-{page_number}-{index}",
                        label=item.label,
                        text=item.text,
                        order=item.order,
                        page=page_number,
                    )
                )

        return ExtractionResult(
            questions=questions,
            answers=[],
        )

    def extract_answers(
    self,
    file_path: str | Path,
    mime_type: str,
    output_dir: str | Path,
) -> list[Answer]:

        page_paths = normalize_document(
            file_path=file_path,
            mime_type=mime_type,
            output_dir=output_dir,
        )

        answers: list[Answer] = []

        for page_number, page_path in enumerate(
            page_paths,
            start=1,
        ):
            result = self.gemini_service.extract_answers_from_page(
                image_path=str(page_path),
                page_number=page_number,
            )

            for index, item in enumerate(
                result.answers,
                start=1,
            ):
                regions = [
                    AnswerRegion(
                        page=region.page,
                        box=normalize_box(region.box_2d),
                    )
                    for region in item.regions
                ]

                answers.append(
                    Answer(
                        id=f"a-{page_number}-{index}",
                        question_label=item.question_label,
                        text=item.text,
                        regions=regions,
                    )
                )

        return group_answers(answers)

    
def group_answers(
    answers: list[Answer],
) -> list[Answer]:
        grouped: list[Answer] = []
        current: Answer | None = None

        for answer in answers:
            if answer.question_label is not None:
                current = answer
                grouped.append(answer)
                continue

            if current is not None:
                current.text += "\n" + answer.text
                current.regions.extend(answer.regions)
            else:
                grouped.append(answer)

        return grouped
