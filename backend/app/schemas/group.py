from datetime import datetime

from app.schemas.post import PostResponse
from app.schemas.survey import SurveyResponse
from app.schemas.user import UserPublic
from app.types import Role
from fastapi import File, Form, UploadFile
from pydantic import BaseModel, ConfigDict, Field


class GroupBase(BaseModel):
    name: str = Field(min_length=1, max_length=50)
    description: str = Field(min_length=1)


class GroupResponse(GroupBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    creator_id: int
    created_at: datetime
    posts: list[PostResponse]
    surveys: list[SurveyResponse]
    users: list[UserPublic]


class GroupCreate(BaseModel):
    name: str = Form(min_length=1, max_length=50)
    description: str = Form(min_length=1)
    icon: UploadFile = File()


class GroupUpdate(BaseModel):
    name: str | None = Field(min_length=1, max_length=50)
    description: str | None = Field(min_length=1)


class GroupMemberUpdate(BaseModel):
    role: Role

class GroupMemberResponse(BaseModel):
    id: int
    joined_at: datetime
    user_id: int
    group_id: int
    role: Role
