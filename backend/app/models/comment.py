from datetime import UTC, datetime
from typing import TYPE_CHECKING, Optional

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Integer,
    String,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..db import Base

if TYPE_CHECKING:
    from backend.app.models.post import Post
    from backend.app.models.survey import Survey
    from backend.app.models.user import User


class Comment(Base):
    __tablename__ = "comment"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    content: Mapped[str] = mapped_column(String(200), nullable=False)
    creator_id: Mapped[int] = mapped_column(ForeignKey("user.id"), nullable=False)
    post_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("post.id", ondelete="CASCADE"), nullable=True, index=True
    )

    survey_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("survey.id", ondelete="CASCADE"), nullable=True, index=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(UTC)
    )
    edited_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    edited: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    creator: Mapped[User] = relationship(back_populates="comments")
    post: Mapped[Optional[Post]] = relationship(back_populates="comments")
    survey: Mapped[Optional[Survey]] = relationship(back_populates="comments")

    __table_args__ = (
        CheckConstraint(
            "(survey_id IS NOT NULL AND post_id IS NULL) OR"
            "(survey_id IS NULL AND post_id IS NOT NULL)",
            name="check_comment_has_one_parent_entity",
        ),
    )
