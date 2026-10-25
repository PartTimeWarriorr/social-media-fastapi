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
    Column("user_id", Integer, ForeignKey("user.id")),
    Column("survey_id", Integer, ForeignKey("survey.id")),
    Column("option_id", Integer, ForeignKey("survey_option.id")),
    PrimaryKeyConstraint("user_id", "survey_id"),
    ForeignKeyConstraint(
        ["survey_id", "option_id"], ["survey_option.survey_id", "survey_option.id"]
    ),
)
