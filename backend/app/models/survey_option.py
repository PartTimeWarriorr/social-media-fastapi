from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, Integer, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..db import Base

if TYPE_CHECKING:
    from backend.app.models.survey import Survey


class SurveyOption(Base):
    __tablename__ = "survey_option"
    __table_args__ = (UniqueConstraint("survey_id", "id"),)
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    survey_id: Mapped[int] = mapped_column(
        ForeignKey("survey.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    text: Mapped[str] = mapped_column(String(200), nullable=False)

    survey: Mapped[Survey] = relationship(back_populates="options")
