from pydantic import BaseModel


class BoundingBox(BaseModel):
    x: float
    y: float
    width: float
    height: float


class AnswerRegion(BaseModel):
    page: int
    box: BoundingBox


class Question(BaseModel):
    id: str
    label: str
    text: str
    order: int
    page: int


class Answer(BaseModel):
    id: str
    question_label: str | None
    text: str
    regions: list[AnswerRegion]


class ExtractionResult(BaseModel):
    questions: list[Question]
    answers: list[Answer]