from sqlmodel import Field, SQLModel


class UserBase(SQLModel):
    email: str = Field(index=True)
    name: str = Field(index=True)

class User(UserBase, table=True):
    id: int | None = Field(default=None, primary_key=True)
    password: str

class UserCreate(UserBase):
    password: str

class UserUpdate(UserBase):
    email: str | None = None
    name: str | None = None
    password: str | None = None

class UserPublic(UserBase):
    id: int
