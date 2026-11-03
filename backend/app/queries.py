from app.models import Group, GroupMember, User
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload


async def get_group_membership(
    user_id: int,
    group_id: int,
    db: AsyncSession,
) -> GroupMember | None:
    result = await db.execute(
        select(GroupMember).where(
            GroupMember.user_id == user_id, GroupMember.group_id == group_id
        )
    )

    return result.scalars().first()


async def get_group_membership_inc_user(
    user_id: int, group_id: int, db: AsyncSession
) -> GroupMember | None:
    result = await db.execute(
        select(GroupMember)
        .where(GroupMember.user_id == user_id, GroupMember.group_id == group_id)
        .options(selectinload(GroupMember.user))
    )
    return result.scalars().first()


async def get_group_by_id(group_id: int, db: AsyncSession) -> Group:
    result = await db.execute(select(Group).where(Group.id == group_id))
    return result.scalars().first()


async def get_group_detailed_by_id(group_id: int, db: AsyncSession) -> Group:
    result = await db.execute(
        select(Group)
        .where(Group.id == group_id)
        .options(
            selectinload(Group.posts),
            selectinload(Group.surveys),
            selectinload(Group.memberships),
        )
    )
    return result.scalars().first()


async def get_user_by_id(user_id: int, db: AsyncSession) -> User:
    result = await db.execute(select(User).where(User.id == user_id))
    return result.scalars().first()
