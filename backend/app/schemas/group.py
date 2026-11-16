from datetime import datetime

from app.schemas.post import PostResponse
from app.schemas.survey import SurveyResponse
from app.types import Role
from fastapi import File, Form, UploadFile
from pydantic import BaseModel, ConfigDict, Field


class GroupMemberResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    joined_at: datetime
    user_id: int
    group_id: int
    role: Role

class GroupMembershipResponse(BaseModel):
    model_config= ConfigDict(from_attributes=True)
    joined_at: datetime
    user_id: int
    group_id: int
    group_name: str
    role: Role


class GroupBase(BaseModel):
    name: str = Field(min_length=1, max_length=50)
    description: str = Field(min_length=1)


class GroupResponse(GroupBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    creator_id: int
    created_at: datetime
    posts: list[PostResponse] = Field(default_factory=[])
    surveys: list[SurveyResponse] = Field(default_factory=[])
    memberships: list[GroupMemberResponse] = Field(default_factory=[])


class GroupCreate(BaseModel):
    name: str = Form(min_length=1, max_length=50)
    description: str = Form(min_length=1)
    icon: UploadFile = File()


class GroupUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=50)
    description: str | None = Field(default=None, min_length=1)


class GroupMemberUpdate(BaseModel):
    role: Role
