from datetime import UTC, datetime
from typing import TYPE_CHECKING

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy import Enum as SqlEnum
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..db import Base
from ..types import Visibility

if TYPE_CHECKING:
    from backend.app.models.comment import Comment
    from backend.app.models.group import Group
    from backend.app.models.survey_option import SurveyOption
    from backend.app.models.user import User


class Survey(Base):
    __tablename__ = "survey"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(100), nullable=False)
    content: Mapped[str | None] = mapped_column(Text, nullable=True)
    creator_id: Mapped[int] = mapped_column(
        ForeignKey("user.id"), nullable=False, index=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(UTC)
    )
    edited_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    visibility: Mapped[Visibility] = mapped_column(
        SqlEnum(Visibility, values_callable=lambda t: [str(item.value) for item in t]),
        nullable=False,
        default=lambda: Visibility.PUBLIC,
    )
    group_id: Mapped[int | None] = mapped_column(
        ForeignKey("group.id"),
        nullable=True,
    )

    group: Mapped[Group | None] = relationship(back_populates="surveys", lazy="raise")
    creator: Mapped[User] = relationship(back_populates="surveys", lazy="raise")
    options: Mapped[list[SurveyOption]] = relationship(
        back_populates="survey",
        cascade="all, delete",
        passive_deletes=True,
    )
    comments: Mapped[list[Comment]] = relationship(
        back_populates="survey",
        cascade="all, delete",
        passive_deletes=True,
        lazy="raise",
    )

    __table_args__ = (
        CheckConstraint(
            "(group_id IS NOT NULL AND visibility = 'private') OR"
            "(group_id IS NULL AND visibility = 'public')",
            name="check_private_survey_has_group_id",
        ),
    )

    @property
    def edited(self) -> bool:
        return self.edited_at is not None
