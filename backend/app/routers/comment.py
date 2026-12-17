from datetime import UTC, datetime
from typing import Annotated

from app.permissions import can_manage_resource
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from ..auth import get_current_user
from ..db import AsyncDatabaseDependency
from ..models import Comment
from ..schemas.comment import CommentResponse, CommentUpdate
from ..schemas.user import UserPrivate

comment_router = APIRouter(prefix="/comment", tags=["comment"])


@comment_router.patch("/{comment_id}", response_model=CommentResponse)
async def update_comment(
    comment_id: int,
    comment_dict: CommentUpdate,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
):
    result = await db.execute(
        select(Comment)
        .where(Comment.id == comment_id)
        .options(selectinload(Comment.post), selectinload(Comment.survey))
    )
    comment = result.scalars().first()

    if comment is None:
        raise HTTPException(
            detail="Comment not found", status_code=status.HTTP_404_NOT_FOUND
        )

    await can_manage_resource(
        db,
        current_user,
        comment,
        comment.post.group_id if comment.post is not None else comment.survey.group_id,
    )

    comment.content = comment_dict.content
    comment.edited_at = datetime.now(UTC)

    await db.commit()
    await db.refresh(comment, attribute_names=["creator"])

    return comment


@comment_router.delete("/{comment_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_comment(
    comment_id: int,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
):
    result = await db.execute(
        select(Comment)
        .where(Comment.id == comment_id)
        .options(selectinload(Comment.post), selectinload(Comment.survey))
    )
    comment = result.scalars().first()

    if comment is None:
        raise HTTPException(
            detail="Comment not found", status_code=status.HTTP_404_NOT_FOUND
        )

    await can_manage_resource(
        db,
        current_user,
        comment,
        comment.post.group_id if comment.post is not None else comment.survey.group_id,
    )

    await db.delete(comment)
    await db.commit()
