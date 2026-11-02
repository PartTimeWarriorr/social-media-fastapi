from datetime import UTC, datetime

from sqlalchemy import DateTime, ForeignKey, Integer
from sqlalchemy import Enum as SqlEnum
from sqlalchemy.orm import Mapped, mapped_column

from ..db import Base
from ..types import Role


class GroupMember(Base):
    __tablename__ = "group_member"
    user_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("user.id"), primary_key=True
    )
    group_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("group.id"), primary_key=True
    )

    role: Mapped[Role] = mapped_column(
        SqlEnum(Role), nullable=False, default=lambda: Role.MEMBER
    )

    joined_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(UTC)
    )
