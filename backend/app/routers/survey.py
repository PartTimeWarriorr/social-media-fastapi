from datetime import UTC, datetime
from typing import Annotated

from fastapi import APIRouter, Depends, status
from fastapi.exceptions import HTTPException
from sqlalchemy import and_, insert, select
from sqlalchemy.orm import selectinload

from ..auth import get_current_user
from ..db import AsyncDatabaseDependency
from ..models import Survey, SurveyOption
from ..models.associations import user_survey_option
from ..schemas.survey import SurveyCreate, SurveyResponse, SurveyUpdate, SurveyVote
from ..schemas.user import UserPrivate

survey_routes = APIRouter(
    prefix="/survey",
    tags=["survey"],
)


@survey_routes.get("/{survey_id}", response_model=SurveyResponse)
async def get_survey_by_id(
    survey_id: int, db: AsyncDatabaseDependency
) -> SurveyResponse:
    result = await db.execute(
        select(Survey)
        .where(Survey.id == survey_id)
        .options(selectinload(Survey.creator), selectinload(Survey.options))
    )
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


@survey_routes.patch("/{survey_id}", response_model=SurveyResponse)
async def edit_survey(
    survey_id: int,
    survey_dict: SurveyUpdate,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
):
    result = await db.execute(select(Survey).where(Survey.id == survey_id))
    existing_survey = result.scalars().first()
    if existing_survey is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No survey with id {survey_id} found.",
        )

    if existing_survey.creator_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Current user cannot edit survey with id {survey_id}",
        )

    update_data = survey_dict.model_dump(exclude_unset=True)
    for field, value in update_data:
        setattr(existing_survey, field, value)

    existing_survey.edited = True
    existing_survey.edited_at = datetime.now(UTC)

    await db.commit()
    await db.refresh(existing_survey)
    return existing_survey


@survey_routes.delete("/{survey_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_survey(
    survey_id: int,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
):
    result = await db.execute(select(Survey).where(Survey.id == survey_id))
    survey = result.scalars().first()

    if survey is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No survey with id {survey_id} found.",
        )

    if survey.creator_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Current user cannot delete survey with id {survey_id}",
        )

    await db.delete(survey)
    await db.commit()


# TODO: Send error when trying to vote again on a survey
@survey_routes.post("/{survey_id}/vote", response_model=SurveyResponse)
async def vote_on_survey(
    survey_id: int,
    survey_vote: SurveyVote,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
):
    result = await db.execute(
        select(SurveyOption).where(
            and_(
                SurveyOption.survey_id == survey_id,
                SurveyOption.text == survey_vote.option,
            )
        )
    )
    survey_option = result.scalars().first()

    if survey_option is None:
        raise HTTPException(
            detail=f"No option {survey_vote.option} found"
            "for survey with id {survey_id}",
            status_code=status.HTTP_404_NOT_FOUND,
        )

    insert_query = user_survey_option.insert().values(
        user_id=current_user.id, survey_id=survey_id, option_id=survey_option.id
    )
    await db.execute(insert_query)
    await db.commit()

    result = await db.execute(
        select(Survey)
        .where(Survey.id == survey_id)
        .options(selectinload(Survey.options), selectinload(Survey.creator))
    )
    survey = result.scalars().first()
    return survey
