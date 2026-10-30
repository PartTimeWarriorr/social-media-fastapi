from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field, model_validator

from .user import UserPublic


class CommentCreate(BaseModel):
    content: str = Field(min_length=1, max_length=200)

class CommentUpdate(CommentCreate):
    pass

class CommentResponse(BaseModel):
    id: int
    creator_id: int
    post_id: Optional[int] = None
    survey_id: Optional[int] = None

    content: str = Field(min_length=1, max_length=200)

    created_at: datetime
    edited: bool
    edited_at: Optional[datetime] = None

    creator: UserPublic

    @model_validator(mode="after")
    def _has_at_least_one_entity(self):
        # Comment should be under either a post or a survey
        has_post = self.post_id is not None
        has_survey = self.survey_id is not None

        if not (has_post or has_survey):
            raise ValueError("Model should have one of post_id and survey_id")

        return self
