from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from ..types import Visibility
from .user import UserPublic


class SurveyOptionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    survey_id: int
    text: str


class SurveyOptionResult(BaseModel):
    id: int
    text: str
    votes: int
    percentage: float


class SurveyResultsResponse(BaseModel):
    survey_id: int
    title: str
    total_votes: int
    options: list[SurveyOptionResult]


class SurveyBase(BaseModel):
    title: str = Field(min_length=1, max_length=100)
    content: str = Field(min_length=1)
    options: list[SurveyOptionResponse] = Field(default_factory=list)
    group_id: int | None = None


class SurveyCreate(SurveyBase):
    title: str = Field(min_length=1, max_length=100)
    content: str = Field(min_length=1)
    options: list[str] = Field(default_factory=list)
    group_id: int | None = None
    visibility: Visibility = Field(default=lambda: Visibility.PUBLIC)


class SurveyUpdate(BaseModel):
    content: str | None = None


class SurveyResponse(SurveyBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    creator_id: int
    created_at: datetime
    creator: UserPublic | None = None
    results: dict[str, int] | None = None


class SurveyVote(BaseModel):
    option_id: int
