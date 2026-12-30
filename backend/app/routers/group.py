from pathlib import Path
from typing import Annotated

from app.auth import get_current_user
from app.db import AsyncDatabaseDependency
from app.filtering import FilteringParams
from app.image_utils import ImageType, delete_image, process_image
from app.models import Group, GroupMember, Post, Survey
from app.models.user import User
from app.pagination import PaginationParams
from app.permissions import has_moderator_role, has_owner_role
from app.queries import (
    create_notification,
    get_group_by_id,
    get_group_detailed_by_id,
    get_group_membership,
    get_posts,
    get_surveys,
    get_user_by_id,
)
from app.schemas.group import (
    GroupCreate,
    GroupMemberResponse,
    GroupMemberUpdate,
    GroupResponse,
    GroupUpdate,
)
from app.schemas.post import PostResponse
from app.schemas.survey import SurveyResponse
from app.schemas.user import UserPrivate, UserPublic, UserPublicMember
from app.types import NotificationType, Role, Visibility
from fastapi import APIRouter, Depends, File, HTTPException, Response, status
from fastapi.responses import FileResponse
from PIL import UnidentifiedImageError
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import selectinload
from starlette.concurrency import run_in_threadpool

group_router = APIRouter(prefix="/group", tags=["group"])


@group_router.get("/{group_id}", response_model=GroupResponse)
async def get_group(
    group_id: int,
    current_user: Annotated[
        UserPrivate,
        Depends(get_current_user),
    ],
    db: AsyncDatabaseDependency,
):
    group = await get_group_by_id(group_id, db)
    if group is None:
        raise HTTPException(
            detail="Group not found", status_code=status.HTTP_404_NOT_FOUND
        )

    membership = await get_group_membership(current_user.id, group_id, db)
    if membership is None:
        raise HTTPException(
            detail="You're not a member of this group",
            status_code=status.HTTP_401_UNAUTHORIZED,
        )

    return group


@group_router.get("/{group_id}/picture", response_class=FileResponse)
async def get_profile_picture(group_id: int, db: AsyncDatabaseDependency):
    result = await db.execute(select(Group).where(Group.id == group_id))
    group = result.scalars().first()
    if group is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No groupd with id {group_id} found.",
        )
    image_path = Path(group.image_path)
    if not image_path.is_file():
        return Response(status_code=status.HTTP_204_NO_CONTENT)

    return FileResponse(path=image_path)


@group_router.get("/{group_id}/posts", response_model=list[PostResponse])
async def get_group_posts(
    group_id: int,
    pagination_params: PaginationParams,
    current_user: Annotated[
        UserPrivate,
        Depends(get_current_user),
    ],
    db: AsyncDatabaseDependency,
):
    result = await db.execute(select(Group).where(Group.id == group_id))
    group = result.scalars().first()

    if group is None:
        raise HTTPException(
            detail="Group not found", status_code=status.HTTP_404_NOT_FOUND
        )

    membership = await get_group_membership(current_user.id, group_id, db)
    if membership is None:
        raise HTTPException(
            detail="You're not a member of this group",
            status_code=status.HTTP_401_UNAUTHORIZED,
        )

    posts = await get_posts(
        db=db,
        pagination_params=pagination_params,
        visibility=Visibility.PRIVATE,
        group_id=group_id,
    )

    return posts


@group_router.get("/{group_id}/surveys", response_model=list[SurveyResponse])
async def get_group_surveys(
    group_id: int,
    pagination_params: PaginationParams,
    current_user: Annotated[
        UserPrivate,
        Depends(get_current_user),
    ],
    db: AsyncDatabaseDependency,
):
    result = await db.execute(
        select(Group).where(Group.id == group_id).options(selectinload(Group.surveys))
    )
    group = result.scalars().first()

    if group is None:
        raise HTTPException(
            detail="Group not found", status_code=status.HTTP_404_NOT_FOUND
        )

    membership = await get_group_membership(current_user.id, group_id, db)
    if membership is None:
        raise HTTPException(
            detail="You're not a member of this group",
            status_code=status.HTTP_401_UNAUTHORIZED,
        )

    surveys = await get_surveys(
        db=db,
        pagination_params=pagination_params,
        visibility=Visibility.PRIVATE,
        group_id=group_id,
    )

    return surveys


@group_router.post("/", response_model=GroupResponse)
async def create_group(
    group_dict: Annotated[GroupCreate, File()],
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
):

    if group_dict.icon:
        content = await group_dict.icon.read()
        try:
            filename = await run_in_threadpool(
                process_image, content=content, image_type=ImageType.GROUP_PIC
            )
        except UnidentifiedImageError as err:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid image file. Please upload a valid image.",
            ) from err
    new_group = Group(
        name=group_dict.name,
        description=group_dict.description,
        image_file=filename if group_dict.icon is not None else None,
        creator_id=current_user.id,
    )

    db.add(new_group)
    await db.flush()

    new_membership = GroupMember(
        user_id=current_user.id, group_id=new_group.id, role=Role.OWNER
    )
    db.add(new_membership)
    await db.commit()
    await db.refresh(new_group, attribute_names=["posts", "surveys", "memberships"])

    return new_group


@group_router.patch("/{group_id}", response_model=GroupResponse)
async def update_group(
    group_id: int,
    group_dict: GroupUpdate,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
):
    group = await get_group_detailed_by_id(group_id, db)
    if group is None:
        raise HTTPException(
            detail="Group not found", status_code=status.HTTP_404_NOT_FOUND
        )

    await has_moderator_role(current_user.id, group_id, db)

    update_data = group_dict.model_dump(exclude_unset=True)
    for field, val in update_data.items():
        setattr(group, field, val)

    await db.commit()
    await db.refresh(group)
    return group


@group_router.delete("/{group_id}", status_code=status.HTTP_202_ACCEPTED)
async def delete_group(
    group_id: int,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
):
    group = await get_group_by_id(group_id, db)
    if group is None:
        raise HTTPException(
            detail="Group not found", status_code=status.HTTP_404_NOT_FOUND
        )

    await has_owner_role(current_user.id, group_id, db)

    await db.delete(group)
    await db.commit()
    await run_in_threadpool(
        delete_image, filename=group.image_file, image_type=ImageType.GROUP_PIC
    )


@group_router.get("/{group_id}/members", response_model=list[UserPublicMember])
async def get_group_members(
    group_id: int,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    filtering_params: FilteringParams,
    db: AsyncDatabaseDependency,
):
    group = await get_group_by_id(group_id, db)
    if group is None:
        raise HTTPException(
            detail="Group not found", status_code=status.HTTP_404_NOT_FOUND
        )

    membership = await get_group_membership(current_user.id, group_id, db)
    if membership is None:
        raise HTTPException(
            detail="You're not a member of this group",
            status_code=status.HTTP_401_UNAUTHORIZED,
        )

    result = await db.execute(
        select(GroupMember)
        .where(
            GroupMember.group_id == group_id,
            GroupMember.user.has(User.name.icontains(filtering_params.search)),
        )
        .options(selectinload(GroupMember.user))
    )
    rows = result.scalars().all()

    users = [
        UserPublic.model_validate(row.user).model_copy(update={"role": row.role})
        for row in rows
    ]

    return users


@group_router.post("/{group_id}/members/{user_id}", response_model=GroupMemberResponse)
async def add_member(
    group_id: int,
    user_id: int,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
):
    group = await get_group_by_id(group_id, db)
    if group is None:
        raise HTTPException(
            detail="Group not found", status_code=status.HTTP_404_NOT_FOUND
        )

    user = await get_user_by_id(user_id, db)
    if user is None:
        raise HTTPException(
            detail="User not found", status_code=status.HTTP_404_NOT_FOUND
        )

    await has_moderator_role(current_user.id, group_id, db)

    new_membership = GroupMember(
        user_id=user_id,
        group_id=group_id,
        role=Role.MEMBER,
    )
    db.add(new_membership)

    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="User is already a member of this group",
        )
    await create_notification(
        db,
        recipient_id=user_id,
        sender_id=current_user.id,
        sender_name=current_user.name,
        group_id=group_id,
        group_name=group.name,
        notification_type=NotificationType.ADDED_TO_GROUP,
    )
    return new_membership


@group_router.patch("/{group_id}/members/{user_id}", response_model=GroupMemberResponse)
async def change_member_role(
    group_id: int,
    user_id: int,
    group_member_dict: GroupMemberUpdate,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
):
    group = await get_group_by_id(group_id, db)
    if group is None:
        raise HTTPException(
            detail="Group not found", status_code=status.HTTP_404_NOT_FOUND
        )

    user = await get_user_by_id(user_id, db)
    if user is None:
        raise HTTPException(
            detail="User not found", status_code=status.HTTP_404_NOT_FOUND
        )
    if user_id == current_user.id:
        raise HTTPException(
            detail="Cannot change own role", status_code=status.HTTP_400_BAD_REQUEST
        )

    await has_moderator_role(current_user.id, group_id, db)

    membership = await get_group_membership(user_id, group_id, db)
    if membership is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            details="User is not a member of this group",
        )

    if membership.role == Role.OWNER:
        raise HTTPException(
            detail="Cannot change group owner's role",
            status_code=status.HTTP_400_BAD_REQUEST,
        )

    new_role = group_member_dict.role
    if new_role == Role.OWNER:
        raise HTTPException(
            detail="Cannot assign owner role", status_code=status.HTTP_400_BAD_REQUEST
        )

    membership.role = new_role

    await db.commit()

    return membership


@group_router.delete(
    "/{group_id}/members/{user_id}", status_code=status.HTTP_202_ACCEPTED
)
async def remove_member(
    group_id: int,
    user_id: int,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
):
    group = await get_group_by_id(group_id, db)
    if group is None:
        raise HTTPException(
            detail="Group not found", status_code=status.HTTP_404_NOT_FOUND
        )

    user = await get_user_by_id(user_id, db)
    if user is None:
        raise HTTPException(
            detail="User not found", status_code=status.HTTP_404_NOT_FOUND
        )
    if user_id == current_user.id:
        raise HTTPException(
            detail="Cannot remove self from group",
            status_code=status.HTTP_400_BAD_REQUEST,
        )

    await has_moderator_role(current_user.id, group_id, db)

    membership = await get_group_membership(user_id, group_id, db)
    if membership is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            details="User is not a member of this group",
        )

    if membership.role == Role.OWNER:
        raise HTTPException(
            detail="Cannot remove member",
            status_code=status.HTTP_400_BAD_REQUEST,
        )

    if membership.role == Role.MODERATOR:
        await has_owner_role(current_user.id, group_id, db)

    await db.delete(membership)
    await db.commit()


@group_router.get("/{group_id}/membership", response_model=GroupMemberResponse)
async def get_current_user_group_membership(
    group_id: int,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
):
    group = await get_group_by_id(group_id, db)
    if group is None:
        raise HTTPException(
            detail="Group not found", status_code=status.HTTP_404_NOT_FOUND
        )

    membership = await get_group_membership(current_user.id, group_id, db)
    if membership is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            details="User is not a member of this group",
        )

    return membership
