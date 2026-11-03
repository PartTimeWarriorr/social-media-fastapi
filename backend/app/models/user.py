from datetime import UTC, datetime
from typing import TYPE_CHECKING

from sqlalchemy import Boolean, DateTime, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..db import Base

if TYPE_CHECKING:
    from app.models import GroupMember

    from backend.app.models.comment import Comment
    from backend.app.models.group import Group
    from backend.app.models.post import Post
    from backend.app.models.survey import Survey


class User(Base):
    __tablename__ = "user"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    email: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    password: Mapped[str] = mapped_column(String(200), nullable=False)
    image_file: Mapped[str | None] = mapped_column(
        String(250), nullable=True, default=None
    )
    biography: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(UTC),
    )
    is_admin: bool = mapped_column(Boolean, nullable=False)

    posts: Mapped[list[Post]] = relationship(back_populates="creator")
    surveys: Mapped[list[Survey]] = relationship(back_populates="creator")
    comments: Mapped[list[Comment]] = relationship(back_populates="creator")
    groups: Mapped[list[Group]] = relationship(back_populates="users")
    memberships: Mapped[list[GroupMember]] = relationship(back_populates="users")

    @property
    def image_path(self) -> str:
        return f"media/profile_pics/{self.image_file}"
