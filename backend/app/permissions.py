from app.models import Comment, Post, Survey
from app.queries import get_group_membership, get_group_membership_inc_user
from app.schemas.user import UserPrivate
from app.types import Role
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

# TODO: Change when adding groups


# def has_edit_permission(current_user: UserPrivate, entity_creator_id: int):
#     return is_admin(current_user) or is_creator(current_user, entity_creator_id)


# # TODO: Change when adding private accounts?
# def has_view_permission(current_user: UserPrivate, group: str | None = None):
#     if group is not None:
#         return is_admin(current_user) or is_group_member(current_user, group)
#     else:
#         return True


# def is_admin(user: UserPrivate) -> bool:
#     return user.is_admin


# def is_creator(user: UserPrivate, entity_creator_id: int) -> bool:
#     return user.id == entity_creator_id


# def is_group_member(user: UserPrivate, group: str) -> bool:
#     return True


async def has_moderator_role(user_id: int, group_id: int, db: AsyncSession):
    membership = await get_group_membership_inc_user(user_id, group_id, db)
    if membership is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            details="You're not a member of this group",
        )

    if membership.user.is_admin:
        return

    if membership.role not in [Role.MODERATOR, Role.OWNER]:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing moderator permissions"
        )

    return

async def has_owner_role(user_id: int, group_id: int, db: AsyncSession):
    membership = await get_group_membership_inc_user(user_id, group_id, db)
    if membership is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            details="You're not a member of this group",
        )

    if membership.user.is_admin:
        return

    if membership.role == Role.OWNER:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing owner permissions"
        )

    return


async def can_create_resource(
    db: AsyncSession, user: UserPrivate, group_id: int | None = None
):
    if group_id is None or user.is_admin:
        return

    membership = await get_group_membership(user.id, group_id, db)
    if membership is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            details="Must be a group member to post",
        )


async def can_manage_resource(
    db: AsyncSession,
    user: UserPrivate,
    resource: Post | Survey | Comment,
    group_id: int | None = None,
):
    if user.is_admin:
        return

    if group_id is None:
        if resource.creator_id != user.id:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED, details="Cannot manage post"
            )

    if group_id is not None:
        membership = await get_group_membership(user.id, group_id, db)
        if membership is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                details="Must be a group member to post",
            )

        if (
            membership.role not in [Role.MODERATOR, Role.OWNER]
            and user.id != resource.creator_id
        ):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                details="Cannot manage post",
            )


async def can_view_resource(
    db: AsyncSession, user: UserPrivate | None, resource: Post | Survey
):
    if user is not None and user.is_admin:
        return

    if resource.visibility.value == "private":
        if resource.group_id is None:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Invalid private resource configuration",
            )
        if user is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Authentication required",
            )
        membership = await get_group_membership(user.id, resource.group_id, db)

        if membership is None:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You don't have permission to view this resource",
            )


async def can_comment_resource(
    db: AsyncSession, user: UserPrivate | None, resource: Post | Survey
):
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required"
        )
    await can_view_resource(db, user, resource)
