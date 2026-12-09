from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


class OptionIn(BaseModel):
    text: str = Field(min_length=1, max_length=500)
    is_correct: bool = False

    @field_validator("text")
    @classmethod
    def _strip(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Option text is required")
        return v


class QuestionIn(BaseModel):
    text: str = Field(min_length=1, max_length=1000)
    options: list[OptionIn]

    @field_validator("text")
    @classmethod
    def _strip(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Question text is required")
        return v

    @model_validator(mode="after")
    def _check_options(self):
        if len(self.options) < 2:
            raise ValueError("Each question needs at least 2 options")
        if sum(1 for o in self.options if o.is_correct) != 1:
            raise ValueError("Each question needs exactly one correct option")
        return self


class AssessmentIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    pass_mark: int = Field(default=70, ge=0, le=100)
    questions: list[QuestionIn] = Field(default_factory=list)

    @field_validator("title")
    @classmethod
    def _strip(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Title is required")
        return v


class OptionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    text: str
    is_correct: bool


class QuestionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    text: str
    options: list[OptionOut]


class AssessmentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    pass_mark: int
    questions: list[QuestionOut]
