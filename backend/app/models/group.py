from datetime import UTC, datetime
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..db import Base

if TYPE_CHECKING:
    from models.group_member import GroupMember
    from models.post import Post
    from models.survey import Survey
    from models.user import User


class Group(Base):
    __tablename__ = "group"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(50), nullable=False)
    image_file: Mapped[str | None] = mapped_column(
        String(250), nullable=True, default=None
    )
    creator_id: Mapped[int] = mapped_column(
        ForeignKey("user.id"),
        nullable=False,
        index=True,
    )

    description: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(UTC)
    )

    posts: Mapped[list[Post]] = relationship(back_populates="group")
    surveys: Mapped[list[Survey]] = relationship(back_populates="group")
    # users: Mapped[list[User]] = relationship(back_populates="groups")
    memberships: Mapped[list[GroupMember]] = relationship(
        back_populates="group", cascade="all ,delete-orphan"
    )

    @property
    def image_path(self) -> str:
        return f"media/profile_pics/{self.image_file}"
