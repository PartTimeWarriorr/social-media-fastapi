from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select

from ..auth import get_current_user
from ..db import AsyncDatabaseDependency
from ..models import Comment
from ..permissions import has_edit_permission
from ..schemas.comment import CommentResponse, CommentUpdate
from ..schemas.user import UserPrivate

comment_router = APIRouter(prefix="/comment", tags=["comment"])


@comment_router.patch("/{comment_id}", response_model=CommentResponse)
async def edit_comment(
    comment_id: int,
    comment_dict: CommentUpdate,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
):
    result = await db.execute(select(Comment).where(Comment.id == comment_id))
    comment = result.scalars().first()

    if comment is None:
        raise HTTPException(
            detail="Comment not found", status_code=status.HTTP_404_NOT_FOUND
        )

    if not has_edit_permission(current_user, comment.creator_id):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing permission to edit comment",
        )

    comment.content = comment_dict.content


    await db.commit()
    await db.refresh(comment, attribute_names=["creator"])

    return comment


@comment_router.delete("/{comment_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_comment(
    comment_id: int,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency
):
    result = await db.execute(select(Comment).where(Comment.id == comment_id))
    comment = result.scalars().first()

    if comment is None:
        raise HTTPException(
            detail="Comment not found", status_code=status.HTTP_404_NOT_FOUND
        )

    if not has_edit_permission(current_user, comment.creator_id):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing permission to delete comment",
        )

    await db.delete(comment)
    await db.commit()
