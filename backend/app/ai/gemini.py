from app.schemas.extraction import Answer
import base64
import logging

from pydantic import BaseModel, ValidationError
from google import genai

logger = logging.getLogger("uvicorn.error")


class InvalidGeminiAnswerResponse(Exception):
    def __init__(self, page_number: int):
        super().__init__(f"Invalid Gemini answer response on page {page_number}")
        self.page_number = page_number


class GeminiQuestion(BaseModel):
    label: str
    text: str
    order: int


class GeminiQuestions(BaseModel):
    questions: list[GeminiQuestion]

class GeminiAnswerRegion(BaseModel):
    page: int
    box_2d: list[int]

class GeminiAnswer(BaseModel):
    question_label: str | None
    text: str
    regions: list[GeminiAnswerRegion]


class GeminiAnswers(BaseModel):
    answers: list[GeminiAnswer]

QUESTION_EXTRACTION_PROMPT = """
Extract every question visible on this page.

For each question, return:

- label: the question number or sub-question label exactly as printed
- text: the complete text of the question
- order: the order in which it appears on this page

Rules:

1. Preserve the original question numbering.
2. Treat labelled sub-parts as separate questions.
   For example, 11(a) and 11(b) must be separate entries.
3. Include the complete question text for each entry.
4. Do not include section headings, instructions, marks,
   page numbers, or other non-question content.
5. Preserve mathematical notation as accurately as possible.
6. Do not answer or explain the questions.

Return only the requested structured data.
"""

ANSWER_EXTRACTION_PROMPT = """
Analyze this handwritten student answer sheet page.

Identify every distinct student answer or answer fragment written
on this page.

For each answer, return:

1. The question label printed on the answer sheet, if visible.
2. The answer text visible on this page.
3. Every region occupied by that answer.

QUESTION LABEL EXTRACTION:

The question label must be read from the answer sheet itself.

Look carefully for labels immediately before, beside, or above
the student's written answer.

Labels may have formats such as:
- Q1
- Q2
- 1.
- 2.
- 5(i)
- 5(ii)
- T1(i)
- T1(ii)
- (A)
- (B)
- (a)
- (b)
- i.
- ii.
- iii.

Preserve the label exactly as it appears on the page.

Do NOT infer a question label from the question paper.
Do NOT infer a label from the semantic content of the answer.

Only return null for question_label when there is genuinely
no visible question label associated with the answer.

MULTI-PAGE ANSWERS:

An answer may continue from a previous page.

If the answer continues from a previous page and its question
label is not repeated on the current page:

- return null for question_label;
- return the continuation text visible on this page;
- return the regions occupied by this continuation.

Do not treat an unlabeled continuation as a new question.

A new visible question label indicates the beginning of a new
answer.

ANSWER BOUNDARIES:

A question label and its following handwritten content form one
answer unit.

Associate the label with the handwritten content following it
until:
- another question label appears,
- there is a clear change to another answer,
- or the page ends.

If the page ends while the answer is still being written, treat
the content on the next page as a continuation unless a new
question label appears.

Answers are expected to occur in sequential order on the
answer sheet.

Transcribe the student's answer as accurately as possible.

Preserve mathematical notation, equations, numbering and
intermediate working.

Some written content may not correspond to any question.

Do not invent missing content.

BOUNDING BOXES:

Return every region occupied by the answer or answer fragment.

Use:
[x_min, y_min, x_max, y_max]

Coordinates must be normalized to a 0-1000 scale relative to
the current page.

The bounding boxes should cover the student's written answer,
not unrelated page content.

Return only the requested structured data.
"""


class GeminiService:

    def __init__(self, api_key: str, model: str):
        self.client = genai.Client(api_key=api_key)
        self.model = model

    async def extract_questions_from_page(
        self,
        image_path: str,
    ) -> GeminiQuestions:

        with open(image_path, "rb") as file:
            image_bytes = file.read()

        image_base64 = base64.b64encode(image_bytes).decode("utf-8")

        interaction = await self.client.aio.interactions.create(
            model=self.model,
            input=[
                {
                    "type": "image",
                    "data": image_base64,
                    "mime_type": "image/png",
                },
                {
                    "type": "text",
                    "text": QUESTION_EXTRACTION_PROMPT,
                },
            ],
            response_format={
                "type": "text",
                "mime_type": "application/json",
                "schema": GeminiQuestions.model_json_schema(),
            },
        )

        return GeminiQuestions.model_validate_json(
            interaction.output_text
        )

    async def extract_answers_from_page(
    self,
    image_path: str,
    page_number: int,
) -> GeminiAnswers:

        with open(image_path, "rb") as file:
            image_bytes = file.read()

        image_base64 = base64.b64encode(image_bytes).decode("utf-8")

        interaction = await self.client.aio.interactions.create(
            model=self.model,
            input=[
                {
                    "type": "image",
                    "data": image_base64,
                    "mime_type": "image/png",
                },
                {
                    "type": "text",
                    "text": ANSWER_EXTRACTION_PROMPT,
                },
            ],
            response_format={
                "type": "text",
                "mime_type": "application/json",
                "schema": GeminiAnswers.model_json_schema(),
            },
        )

        output = interaction.output_text
        try:
            return GeminiAnswers.model_validate_json(output)
        except ValidationError:
            logger.warning(
                "Gemini: invalid answer response, page=%d chars=%d status=%s output_tokens=%s",
                page_number,
                len(output or ""),
                getattr(interaction, "status", None),
                getattr(getattr(interaction, "usage", None), "total_output_tokens", None),
            )
            raise InvalidGeminiAnswerResponse(page_number) from None
