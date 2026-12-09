from datetime import datetime

from pydantic import BaseModel, Field


class OptionOut(BaseModel):
    id: int  # index of the option within the question
    text: str


class QuestionOut(BaseModel):
    id: int
    text: str
    options: list[OptionOut]


class QuizOut(BaseModel):
    assessment_id: int
    title: str
    pass_mark: int
    questions: list[QuestionOut]


class AttemptIn(BaseModel):
    # {"<question_id>": <option_id>}; unanswered questions count as wrong.
    answers: dict[int, int] = Field(default_factory=dict)


class AttemptOut(BaseModel):
    id: int
    score: int
    passed: bool
    pass_mark: int
    certificate_id: int | None = None  # filled in by the certificates story
    created_at: datetime


class AttemptSummary(BaseModel):
    best_score: int | None
    latest_score: int | None
    attempt_count: int
    passed: bool
