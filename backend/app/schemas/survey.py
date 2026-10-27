from datetime import datetime
from typing import Dict

from pydantic import BaseModel, ConfigDict, Field

from .user import UserPublic


class SurveyBase(BaseModel):
    title: str = Field(min_length=1, max_length=100)
    content: str = Field(min_length=1)
    options: list[str]


class SurveyCreate(SurveyBase):
    pass


class SurveyUpdate(BaseModel):
    content: str | None = None


class SurveyResponse(SurveyBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    creator_id: int
    created_at: datetime
    creator: UserPublic
    results: Dict[str, int] = {}
