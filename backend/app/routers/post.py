from typing import Annotated

from fastapi import APIRouter, Depends, File, HTTPException, status
from PIL import UnidentifiedImageError
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from starlette.concurrency import run_in_threadpool

from ..auth import get_current_user
from ..db import AsyncDatabaseDependency
from ..image_utils import process_post_image
from ..models.comment import Comment
from ..models.post import Post
from ..pagination import PaginationParams
from ..permissions import has_edit_permission, has_view_permission
from ..schemas.comment import CommentCreate, CommentResponse
from ..schemas.post import PostCreate, PostResponse, PostUpdate
from ..schemas.user import UserPrivate

post_router = APIRouter(
    prefix="/post",
    tags=["post"],
)


@post_router.get("/{post_id}", response_model=PostResponse)
async def get_post_by_id(post_id: int, db: AsyncDatabaseDependency) -> PostResponse:
    result = await db.execute(
        select(Post).where(Post.id == post_id).options(selectinload(Post.creator))
    )
    post = result.scalars().first()

    if post is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No post with id {post_id} found.",
        )
    # Add view permission, add anonymous user to be able to view post?
    # Alternatively: Add only group member check

    return post


@post_router.get("/", response_model=list[PostResponse])
async def get_posts(pagination_params: PaginationParams, db: AsyncDatabaseDependency):
    result = await db.execute(
        select(Post)
        .options(selectinload(Post.creator))
        .offset((pagination_params.page - 1) * pagination_params.limit)
        .limit(pagination_params.limit)
    )
    posts = result.scalars().all()

    return posts


@post_router.post("/", response_model=PostResponse, status_code=status.HTTP_201_CREATED)
async def create_post(
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
    post_dict: Annotated[PostCreate, File()],
) -> PostResponse:
    content = await post_dict.image.read()

    try:
        filename = await run_in_threadpool(process_post_image, content=content)
    except UnidentifiedImageError as err:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid image file. Please upload a valid image.",
        ) from err

    new_post = Post(
        title=post_dict.title,
        content=post_dict.content,
        creator_id=current_user.id,
        image_file=filename,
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

    if not has_edit_permission(current_user, existing_post.creator_id):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Current user cannot edit post with id {post_id}",
        )

    update_data = post_dict.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(existing_post, field, value)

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

    if not has_edit_permission(current_user, post.creator_id):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Current user cannot delete post with id {post_id}",
        )

    await db.delete(post)
    await db.commit()


@post_router.get("/{post_id}/comments", response_model=list[CommentResponse])
async def get_comments(post_id: int, db: AsyncDatabaseDependency):
    result = await db.execute(select(Post).where(Post.id == post_id))
    post = result.scalars().first()

    if post is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found.",
        )

    result = await db.execute(
        select(Comment)
        .where(Comment.post_id == post_id)
        .options(selectinload(Comment.creator))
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

    new_comment = Comment(
        creator_id=current_user.id,
        content=comment_dict.content,
        post_id=post_id,
    )

    db.add(new_comment)
    await db.commit()
    await db.refresh(attribute_names=["creator"])

    return new_comment
