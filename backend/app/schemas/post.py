from datetime import datetime

from fastapi import File, Form, UploadFile
from pydantic import BaseModel, ConfigDict, Field
from ..types import Visibility

from .user import UserPublic


class PostBase(BaseModel):
    title: str = Field(min_length=1, max_length=100)
    content: str = Field(min_length=1)


class PostCreate(BaseModel):
    title: str = Form(min_length=1, max_length=100)
    content: str = Form(min_length=1)
    image: UploadFile | None = File(default=None)
    group_id: int | None = Form(default=None)
    visibility: Visibility = Form(default=lambda: Visibility.PUBLIC)


class PostUpdate(PostBase):
    title: str | None = None
    content: str | None = None


class PostResponse(PostBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    creator_id: int
    created_at: datetime
    creator: UserPublic
    image_file: str | None
