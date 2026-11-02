from sqlalchemy import (
    Column,
    ForeignKey,
    ForeignKeyConstraint,
    Integer,
    PrimaryKeyConstraint,
    Table,
)

from ..db import Base

user_survey_option = Table(
    "user_survey_option",
    Base.metadata,
    Column("user_id", Integer, ForeignKey("user.id", ondelete="CASCADE")),
    Column("survey_id", Integer, ForeignKey("survey.id", ondelete="CASCADE")),
    Column("option_id", Integer, ForeignKey("survey_option.id", ondelete="CASCADE")),
    PrimaryKeyConstraint("user_id", "survey_id"),
    ForeignKeyConstraint(
        ["survey_id", "option_id"],
        ["survey_option.survey_id", "survey_option.id"],
        ondelete="CASCADE",
    ),
)

user_post_like = Table(
    "user_post_like",
    Base.metadata,
    Column("user_id", Integer, ForeignKey("user.id", ondelete="CASCADE")),
    Column("post_id", Integer, ForeignKey("post.id", ondelete="CASCADE")),
    PrimaryKeyConstraint("user_id", "post_id"),
)

user_survey_like = Table(
    "user_survey_like",
    Base.metadata,
    Column("user_id", Integer, ForeignKey("user.id", ondelete="CASCADE")),
    Column("survey_id", Integer, ForeignKey("survey.id", ondelete="CASCADE")),
    PrimaryKeyConstraint("user_id", "survey_id"),
)

user_comment_like = Table(
    "user_comment_like",
    Base.metadata,
    Column("user_id", Integer, ForeignKey("user.id", ondelete="CASCADE")),
    Column("comment_id", Integer, ForeignKey("comment.id", ondelete="CASCADE")),
    PrimaryKeyConstraint("user_id", "comment_id"),
)
