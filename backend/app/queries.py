from app.models import GroupMember
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession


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
