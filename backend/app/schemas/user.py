from app.types import Role
from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UserBase(BaseModel):
    name: str = Field(min_length=1, max_length=50)
    email: EmailStr = Field(max_length=100)


class UserCreate(UserBase):
    biography: str | None = Field(default=None)
    password: str = Field(min_length=8)


class UserUpdate(UserBase):
    email: EmailStr | None = Field(default=None, max_length=100)
    name: str | None = Field(default=None, min_length=1, max_length=50)
    biography: str | None = Field(default=None)


class UserPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    image_file: str | None = None
    image_path: str
    biography: str | None = None
    is_admin: bool = Field(default=False)


class UserPrivate(UserPublic):
    email: EmailStr


class UserPublicMember(UserPublic):
    role: Role

class UserActivityStats(BaseModel):
    posts_created: int
    surveys_created: int
    comments_created: int
    survey_responses: int

