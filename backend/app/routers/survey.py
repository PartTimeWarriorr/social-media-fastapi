from datetime import UTC, datetime
from typing import Annotated

from app.pagination import PaginationParams
from app.queries import create_notification
from app.types import NotificationType, Visibility
from fastapi import APIRouter, Depends, status
from fastapi.exceptions import HTTPException
from sqlalchemy import and_, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import selectinload

from ..auth import get_current_user, get_current_user_optional
from ..db import AsyncDatabaseDependency
from ..models import Comment, Survey, SurveyOption
from ..models.associations import user_survey_option
from ..permissions import (
    can_comment_resource,
    can_create_resource,
    can_manage_resource,
    can_view_resource,
)
from ..queries import get_surveys
from ..schemas.comment import CommentCreate, CommentResponse
from ..schemas.survey import (
    SurveyCreate,
    SurveyOptionResponse,
    SurveyOptionResult,
    SurveyResponse,
    SurveyResultsResponse,
    SurveyUpdate,
    SurveyVote,
)
from ..schemas.user import UserPrivate

survey_router = APIRouter(
    prefix="/survey",
    tags=["survey"],
)


@survey_router.get("/{survey_id}", response_model=SurveyResponse)
async def get_survey_by_id(
    survey_id: int,
    current_user: Annotated[UserPrivate | None, Depends(get_current_user_optional)],
    db: AsyncDatabaseDependency,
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

    await can_view_resource(db, current_user, survey)

    return survey


@survey_router.get("/", response_model=list[SurveyResponse])
async def get_public_surveys(
    pagination_params: PaginationParams, db: AsyncDatabaseDependency
):
    surveys = await get_surveys(
        db=db,
        pagination_params=pagination_params,
        visibility=Visibility.PUBLIC,
    )

    return surveys


@survey_router.post("/", response_model=SurveyResponse)
async def create_survey(
    survey_dict: SurveyCreate,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
):
    await can_create_resource(db, current_user, survey_dict.group_id)

    new_survey = Survey(
        title=survey_dict.title,
        content=survey_dict.content,
        creator_id=current_user.id,
        group_id=survey_dict.group_id,
        visibility=survey_dict.visibility,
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


@survey_router.patch("/{survey_id}", response_model=SurveyResponse)
async def update_survey(
    survey_id: int,
    survey_dict: SurveyUpdate,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
):
    result = await db.execute(
        select(Survey)
        .where(Survey.id == survey_id)
        .options(selectinload(Survey.creator), selectinload(Survey.options))
    )
    existing_survey = result.scalars().first()
    if existing_survey is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No survey with id {survey_id} found.",
        )

    await can_manage_resource(
        db, current_user, existing_survey, existing_survey.group_id
    )

    update_data = survey_dict.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(existing_survey, field, value)
    existing_survey.edited_at = datetime.now(UTC)

    await db.commit()
    await db.refresh(existing_survey)
    return existing_survey


@survey_router.delete("/{survey_id}", status_code=status.HTTP_204_NO_CONTENT)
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

    await can_manage_resource(db, current_user, survey, survey.group_id)

    await db.delete(survey)
    await db.commit()


@survey_router.post("/{survey_id}/vote", response_model=SurveyResponse)
async def vote_on_survey(
    survey_id: int,
    survey_vote: SurveyVote,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
):
    result = await db.execute(select(Survey).where(Survey.id == survey_id))
    survey = result.scalars().first()

    if survey is None:
        raise HTTPException(
            detail="Survey not found.", status_code=status.HTTP_404_NOT_FOUND
        )

    await can_comment_resource(db, current_user, survey)

    result = await db.execute(
        select(SurveyOption).where(
            and_(
                SurveyOption.survey_id == survey_id,
                SurveyOption.id == survey_vote.option_id,
            )
        )
    )
    survey_option = result.scalars().first()

    if survey_option is None:
        raise HTTPException(
            detail="Option not found",
            status_code=status.HTTP_404_NOT_FOUND,
        )

    insert_query = user_survey_option.insert().values(
        user_id=current_user.id, survey_id=survey_id, option_id=survey_option.id
    )

    try:
        await db.execute(insert_query)
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            detail="Cannot vote on a survey more than once.",
            status_code=status.HTTP_409_CONFLICT,
        )

    result = await db.execute(
        select(Survey)
        .where(Survey.id == survey_id)
        .options(selectinload(Survey.options), selectinload(Survey.creator))
    )
    survey = result.scalars().first()
    return survey


@survey_router.get("/{survey_id}/own-vote", response_model=SurveyOptionResponse)
async def get_own_survey_vote(
    survey_id: int,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
):
    result = await db.execute(select(Survey).where(Survey.id == survey_id))
    survey = result.scalars().first()

    if survey is None:
        raise HTTPException(
            detail="Survey not found.", status_code=status.HTTP_404_NOT_FOUND
        )

    await can_view_resource(db, current_user, survey)

    result = await db.execute(
        select(
            user_survey_option.c.survey_id,
            user_survey_option.c.option_id,
            SurveyOption.text,
        )
        .join(
            SurveyOption,
            and_(
                user_survey_option.c.survey_id == SurveyOption.survey_id,
                user_survey_option.c.option_id == SurveyOption.id,
            ),
        )
        .where(
            user_survey_option.c.user_id == current_user.id,
            user_survey_option.c.survey_id == survey_id,
        )
    )
    row = result.first()
    if row is None:
        raise HTTPException(
            detail="Not voted yet.", status_code=status.HTTP_404_NOT_FOUND
        )

    own_vote = SurveyOptionResponse(
        id=row.option_id, survey_id=row.survey_id, text=row.text
    )

    return own_vote


@survey_router.get("/{survey_id}/results", response_model=SurveyResultsResponse)
async def get_survey_results(
    survey_id: int,
    current_user: Annotated[UserPrivate | None, Depends(get_current_user_optional)],
    db: AsyncDatabaseDependency,
):
    result = await db.execute(select(Survey).where(Survey.id == survey_id))
    survey = result.scalars().first()

    if survey is None:
        raise HTTPException(
            detail="Survey not found.", status_code=status.HTTP_404_NOT_FOUND
        )

    await can_view_resource(db, current_user, survey)

    result = await db.execute(
        select(
            SurveyOption.id,
            SurveyOption.survey_id,
            SurveyOption.text,
            func.count(user_survey_option.c.user_id).label("votes"),
        )
        .outerjoin(
            user_survey_option,
            and_(
                SurveyOption.id == user_survey_option.c.option_id,
                SurveyOption.survey_id == user_survey_option.c.survey_id,
            ),
        )
        .where(SurveyOption.survey_id == survey_id)
        .group_by(SurveyOption.id, SurveyOption.text)
    )

    rows = result.all()
    total_votes = sum(row.votes for row in rows)

    options = [
        SurveyOptionResult(
            id=row.id,
            text=row.text,
            votes=row.votes,
            percentage=round(
                (row.votes / total_votes * 100) if total_votes > 0 else 0,
                2,
            ),
        )
        for row in rows
    ]
    return SurveyResultsResponse(
        survey_id=survey_id,
        title=survey.title,
        total_votes=total_votes,
        options=options,
    )


@survey_router.get("/{survey_id}/comments", response_model=list[CommentResponse])
async def get_comments(
    survey_id: int,
    pagination_params: PaginationParams,
    current_user: Annotated[UserPrivate | None, Depends(get_current_user_optional)],
    db: AsyncDatabaseDependency,
):
    result = await db.execute(select(Survey).where(Survey.id == survey_id))
    survey = result.scalars().first()

    if survey is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Survey not found.",
        )

    await can_view_resource(db, current_user, survey)

    result = await db.execute(
        select(Comment)
        .where(Comment.survey_id == survey_id)
        .options(selectinload(Comment.creator))
        .offset((pagination_params.page - 1) * pagination_params.limit)
        .limit(pagination_params.limit)
    )
    comments = result.scalars().all()

    return comments


@survey_router.post("/{survey_id}/comments", response_model=CommentResponse)
async def comment_on_survey(
    comment_dict: CommentCreate,
    survey_id: int,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
):
    result = await db.execute(select(Survey).where(Survey.id == survey_id))
    survey = result.scalars().first()

    if survey is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Survey not found.",
        )

    await can_comment_resource(db, current_user, survey)

    new_comment = Comment(
        creator_id=current_user.id, content=comment_dict.content, survey_id=survey_id
    )

    db.add(new_comment)
    await db.commit()
    await db.refresh(new_comment, attribute_names=["creator"])
    await create_notification(
        db,
        recipient_id=survey.creator_id,
        sender_id=current_user.id,
        sender_name=current_user.name,
        notification_type=NotificationType.SURVEY_COMMENTED,
        survey_id=survey_id,
    )
    return new_comment
