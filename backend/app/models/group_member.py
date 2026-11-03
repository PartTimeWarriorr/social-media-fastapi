from datetime import UTC, datetime
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, ForeignKey, Index, Integer
from sqlalchemy import Enum as SqlEnum
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..db import Base
from ..types import Role

if TYPE_CHECKING:
    from app.models import Group, User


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

    user: Mapped[User] = relationship(back_populates="memberships")
    group: Mapped[Group] = relationship(back_populates="memberships")

    __table_args__ = (
        Index(
            "unique_group_owner",
            "group_id",
            unique=True,
            postgresql_where=(role == Role.OWNER),
        ),
    )
