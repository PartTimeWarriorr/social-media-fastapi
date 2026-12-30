from datetime import UTC, datetime
from pathlib import Path
from typing import Annotated

from app.permissions import (
    can_comment_resource,
    can_create_resource,
    can_manage_resource,
    can_view_resource,
)
from app.queries import create_notification
from app.types import NotificationType, Visibility
from fastapi import APIRouter, Depends, File, HTTPException, Response, status
from fastapi.responses import FileResponse
from PIL import UnidentifiedImageError
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from starlette.concurrency import run_in_threadpool

from ..auth import get_current_user, get_current_user_optional
from ..db import AsyncDatabaseDependency
from ..image_utils import ImageType, delete_image, process_image
from ..models.comment import Comment
from ..models.post import Post
from ..pagination import PaginationParams
from ..queries import get_posts
from ..schemas.comment import CommentCreate, CommentResponse
from ..schemas.post import PostCreate, PostResponse, PostUpdate
from ..schemas.user import UserPrivate

post_router = APIRouter(
    prefix="/post",
    tags=["post"],
)


@post_router.get("/{post_id}", response_model=PostResponse)
async def get_post_by_id(
    post_id: int,
    current_user: Annotated[UserPrivate | None, Depends(get_current_user_optional)],
    db: AsyncDatabaseDependency,
) -> PostResponse:
    result = await db.execute(
        select(Post).where(Post.id == post_id).options(selectinload(Post.creator))
    )
    post = result.scalars().first()

    if post is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No post with id {post_id} found.",
        )

    await can_view_resource(db, current_user, post)

    return post


@post_router.get("/", response_model=list[PostResponse])
async def get_public_posts(
    pagination_params: PaginationParams, db: AsyncDatabaseDependency
):
    posts = await get_posts(
        db=db,
        pagination_params=pagination_params,
        visibility=Visibility.PUBLIC,
    )
    return posts


@post_router.get("/{post_id}/picture", response_class=FileResponse)
async def get_post_picture(post_id: int, db: AsyncDatabaseDependency):
    result = await db.execute(select(Post).where(Post.id == post_id))
    post = result.scalars().first()
    if post is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No post with id {post_id} found.",
        )
    image_path = Path(post.image_path)
    if not image_path.is_file():
        return Response(status_code=status.HTTP_204_NO_CONTENT)

    return FileResponse(path=image_path)


@post_router.post("/", response_model=PostResponse, status_code=status.HTTP_201_CREATED)
async def create_post(
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
    post_dict: Annotated[PostCreate, File()],
) -> PostResponse:

    await can_create_resource(db, current_user, post_dict.group_id)

    if post_dict.image:
        content = await post_dict.image.read()

        try:
            filename = await run_in_threadpool(
                process_image, content=content, image_type=ImageType.POST_IMAGE
            )
        except UnidentifiedImageError as err:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid image file. Please upload a valid image.",
            ) from err

    new_post = Post(
        title=post_dict.title,
        content=post_dict.content,
        creator_id=current_user.id,
        image_file=filename if post_dict.image is not None else None,
        group_id=post_dict.group_id if post_dict.group_id is not None else None,
        visibility=post_dict.visibility,
    )

    db.add(new_post)
    await db.commit()
    await db.refresh(new_post, attribute_names=["creator"])

    return new_post


@post_router.patch("/{post_id}", response_model=PostResponse)
async def update_post(
    post_id: int,
    post_dict: PostUpdate,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
) -> PostResponse:
    result = await db.execute(select(Post).where(Post.id == post_id))
    existing_post = result.scalars().first()
    if existing_post is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No post with id {post_id} found.",
        )

    await can_manage_resource(db, current_user, existing_post, existing_post.group_id)

    update_data = post_dict.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(existing_post, field, value)
    existing_post.edited_at = datetime.now(UTC)

    await db.commit()
    await db.refresh(existing_post, attribute_names=["creator"])
    return existing_post


@post_router.delete("/{post_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_post(
    post_id: int,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
):
    result = await db.execute(select(Post).where(Post.id == post_id))
    post = result.scalars().first()

    if post is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No post with id {post_id} found.",
        )

    await can_manage_resource(db, current_user, post, post.group_id)

    await db.delete(post)
    await db.commit()
    await run_in_threadpool(
        delete_image, filename=post.image_file, image_type=ImageType.POST_IMAGE
    )


@post_router.get("/{post_id}/comments", response_model=list[CommentResponse])
async def get_comments(
    post_id: int,
    pagination_params: PaginationParams,
    current_user: Annotated[UserPrivate | None, Depends(get_current_user_optional)],
    db: AsyncDatabaseDependency,
):
    result = await db.execute(select(Post).where(Post.id == post_id))
    post = result.scalars().first()

    if post is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found.",
        )

    await can_view_resource(db, current_user, post)

    result = await db.execute(
        select(Comment)
        .where(Comment.post_id == post_id)
        .options(selectinload(Comment.creator))
        .offset((pagination_params.page - 1) * pagination_params.limit)
        .limit(pagination_params.limit)
    )
    comments = result.scalars().all()

    return comments


@post_router.post("/{post_id}/comments", response_model=CommentResponse)
async def comment_on_post(
    comment_dict: CommentCreate,
    post_id: int,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
):
    result = await db.execute(select(Post).where(Post.id == post_id))
    post = result.scalars().first()

    if post is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found.",
        )

    await can_comment_resource(db, current_user, post)

    new_comment = Comment(
        creator_id=current_user.id,
        content=comment_dict.content,
        post_id=post_id,
    )

    db.add(new_comment)
    await db.commit()
    await db.refresh(new_comment, attribute_names=["creator"])
    await create_notification(
        db,
        recipient_id=post.creator_id,
        sender_id=current_user.id,
        sender_name=current_user.name,
        notification_type=NotificationType.POST_COMMENTED,
        post_id=post_id,
    )
    return new_comment
