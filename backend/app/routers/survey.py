from typing import Annotated

from fastapi import APIRouter, Depends, status
from fastapi.exceptions import HTTPException
from sqlalchemy import select

from ..auth import get_current_user
from ..db import AsyncDatabaseDependency
from ..models import Survey, SurveyOption
from ..schemas.survey import SurveyCreate, SurveyResponse
from ..schemas.user import UserPrivate

survey_routes = APIRouter(
    prefix="/survey",
    tags=["survey"],
)


@survey_routes.get("/{survey_id}", response_model=SurveyResponse)
async def get_survey_by_id(survey_id: int, db: AsyncDatabaseDependency):
    result = await db.execute(select(Survey).where(Survey.id == survey_id))
    survey = result.scalars().first()

    if survey is None:
        raise HTTPException(
            detail="Survey not found", status_code=status.HTTP_404_NOT_FOUND
        )

    return survey


@survey_routes.post("/", response_model=SurveyResponse)
async def create_survey(
    survey_dict: SurveyCreate,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
):
    new_survey = Survey(
        title=survey_dict.title, content=survey_dict.content, creator_id=current_user.id
    )
    db.add(new_survey)
    await db.commit()
    await db.refresh(new_survey, attribute_names=["options", "creator"])

    for option in survey_dict.options:
        new_option = SurveyOption(survey_id=new_survey.id, text=option)
        db.add(new_option)
        await db.commit()
        await db.refresh(new_option, attribute_names=["survey"])

    return new_survey
