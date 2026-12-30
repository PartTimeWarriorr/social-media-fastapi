from pathlib import Path
from typing import Annotated

from app.config import settings
from app.filtering import FilteringParams
from app.models import Comment, GroupMember, Post, Survey, user_survey_option
from app.pagination import PaginationParams
from app.queries import get_posts, get_surveys
from app.schemas.group import GroupMembershipResponse
from fastapi import Depends, HTTPException, Response, UploadFile, status
from fastapi.responses import FileResponse, Response
from fastapi.routing import APIRouter
from fastapi.security import OAuth2PasswordRequestForm
from PIL import UnidentifiedImageError
from sqlalchemy import func, select
from sqlalchemy.orm import selectinload
from starlette.concurrency import run_in_threadpool

from ..auth import (
    Token,
    authenticate_user,
    create_access_token,
    get_current_user,
    get_current_user_optional,
    get_password_hash,
)
from ..db import AsyncDatabaseDependency
from ..image_utils import ImageType, delete_image, process_image
from ..models.user import User
from ..permissions import has_edit_permission
from ..schemas.post import PostResponse
from ..schemas.survey import SurveyResponse
from ..schemas.user import (
    UserActivityStats,
    UserCreate,
    UserPrivate,
    UserPublic,
    UserUpdate,
)
from ..types import Visibility

user_router = APIRouter(
    prefix="/user",
    tags=["user"],
)


@user_router.get("/me", response_model=UserPrivate)
def get_self(
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
) -> UserPrivate:
    return current_user


@user_router.get("/{user_id}", response_model=UserPublic)
async def get_user_by_id(user_id: int, db: AsyncDatabaseDependency) -> UserPublic:
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalars().first()

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No user with id {user_id} found.",
        )

    return user


@user_router.patch("/{user_id}", response_model=UserPrivate)
async def update_user(
    user_id: int,
    user_dict: UserUpdate,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
) -> UserPrivate:
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalars().first()

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No user with id {user_id} found.",
        )

    if not has_edit_permission(current_user, user.id):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing permission to edit user",
        )

    update_data = user_dict.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(user, field, value)

    await db.commit()
    await db.refresh(user, attribute_names=["posts"])
    return user


@user_router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user(
    user_id: int,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
):
    if current_user.id != user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Cannot delete user."
        )

    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalars().first()

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No user with id {user_id} found.",
        )

    if not has_edit_permission(current_user, user.id):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing permission to delete user",
        )

    old_filename = user.image_file

    await db.delete(user)
    await db.commit()

    if old_filename:
        delete_image(old_filename, ImageType.PROFILE_PIC)


@user_router.get("/{user_id}/posts", response_model=list[PostResponse])
async def get_user_public_posts(
    user_id: int, pagination_params: PaginationParams, db: AsyncDatabaseDependency
) -> list[PostResponse]:
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalars().first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No user with id {user_id} found.",
        )

    posts = await get_posts(
        db=db,
        pagination_params=pagination_params,
        visibility=Visibility.PUBLIC,
        user_id=user_id,
    )

    return posts


@user_router.get("/{user_id}/surveys", response_model=list[SurveyResponse])
async def get_user_public_surveys(
    user_id: int, pagination_params: PaginationParams, db: AsyncDatabaseDependency
) -> list[SurveyResponse]:
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalars().first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No user with id {user_id} found.",
        )

    surveys = await get_surveys(
        db=db,
        pagination_params=pagination_params,
        visibility=Visibility.PUBLIC,
        user_id=user_id,
    )

    return surveys


@user_router.get("/{user_id}/picture", response_class=FileResponse)
async def get_profile_picture(user_id: int, db: AsyncDatabaseDependency):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalars().first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No user with id {user_id} found.",
        )
    image_path = Path(user.image_path)
    if not image_path.is_file():
        return Response(status_code=status.HTTP_204_NO_CONTENT)

    return FileResponse(path=image_path)


@user_router.patch("/{user_id}/picture", response_model=UserPrivate)
async def update_profile_picture(
    user_id: int,
    file: UploadFile,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
) -> UserPrivate:
    if current_user.id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorize to update this user's profile pic.",
        )

    content = await file.read()

    # check if file size is within bounds

    try:
        new_filename = await run_in_threadpool(
            process_image, content=content, image_type=ImageType.PROFILE_PIC
        )
    except UnidentifiedImageError as err:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid image file. Please upload a valid image.",
        ) from err

    old_filename = current_user.image_file

    current_user.image_file = new_filename
    await db.commit()
    await db.refresh(current_user)

    if old_filename:
        delete_image(old_filename, ImageType.PROFILE_PIC)

    return current_user


@user_router.delete("/{user_id}/picture", status_code=status.HTTP_202_ACCEPTED)
async def delete_profile_picture(
    user_id: int,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
):
    if current_user.id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorize to delete this user's profile pic.",
        )

    old_filename = current_user.image_file
    if old_filename is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="No profile pic to delete."
        )

    current_user.image_file = None
    await db.commit()
    await db.refresh(current_user)

    delete_image(old_filename, ImageType.PROFILE_PIC)
    return current_user


@user_router.post(
    "/register", response_model=UserPrivate, status_code=status.HTTP_201_CREATED
)
async def register_user(
    user_dict: UserCreate, db: AsyncDatabaseDependency
) -> UserPrivate:
    result = await db.execute(select(User).where(User.name == user_dict.name))
    existing_user = result.scalars().first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this username already exists",
        )

    result = await db.execute(select(User).where(User.email == user_dict.email))
    existing_email = result.scalars().first()
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email already exists",
        )

    new_user = User(
        name=user_dict.name,
        email=user_dict.email,
        biography=user_dict.biography,
        password=get_password_hash(user_dict.password),
    )

    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)
    return new_user


@user_router.post("/login")
async def login_for_token(
    response: Response,
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
    db: AsyncDatabaseDependency,
):
    user: User | None = await authenticate_user(
        form_data.username, form_data.password, db
    )
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(data={"sub": str(user.id)})
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        secure=True,
        max_age=settings.token_expires_default_minutes * 60,
    )

    return {"message": "Logged in successfully."}


@user_router.post("/logout")
async def logout(response: Response):
    response.delete_cookie(
        key="access_token",
    )

    return {"message": "Logged out successfully."}


@user_router.get("/me/memberships", response_model=list[GroupMembershipResponse])
async def get_group_memberships(
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
):
    result = await db.execute(
        select(GroupMember)
        .where(GroupMember.user_id == current_user.id)
        .options(selectinload(GroupMember.group))
    )
    memberships = result.scalars().all()
    response = [
        GroupMembershipResponse(
            joined_at=row.joined_at,
            group_id=row.group_id,
            group_name=row.group.name,
            user_id=row.user_id,
            role=row.role,
        )
        for row in memberships
    ]
    return response


@user_router.get("/", response_model=list[UserPublic])
async def get_users(
    current_user: Annotated[UserPrivate | None, Depends(get_current_user_optional)],
    filtering_params: FilteringParams,
    pagination_params: PaginationParams,
    db: AsyncDatabaseDependency,
):
    query = (
        select(User)
        .where(User.name.icontains(filtering_params.search))
        .offset((pagination_params.page - 1) * pagination_params.limit)
        .limit(pagination_params.limit)
    )
    # Za men ne pravi logika da tyrsish sebe si
    query = (
        query.where(User.name != current_user.name)
        if current_user is not None
        else query
    )
    result = await db.execute(query)
    users = result.scalars().all()

    return users


@user_router.get("/{user_id}/stats", response_model=UserActivityStats)
async def get_user_activity(user_id: int, db: AsyncDatabaseDependency):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalars().first()

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No user with id {user_id} found.",
        )

    query = select(
        select(func.count())
        .select_from(Post)
        .where(Post.creator_id == user.id)
        .scalar_subquery()
        .label("posts_created"),
        select(func.count())
        .select_from(Survey)
        .where(Survey.creator_id == user.id)
        .scalar_subquery()
        .label("surveys_created"),
        select(func.count())
        .select_from(Comment)
        .where(Comment.creator_id == user.id)
        .scalar_subquery()
        .label("comments_created"),
        select(func.count())
        .select_from(user_survey_option)
        .where(user_survey_option.c.user_id == user.id)
        .scalar_subquery()
        .label("survey_responses"),
    )
    result = await db.execute(query)
    stats = result.mappings().first()
    return stats
