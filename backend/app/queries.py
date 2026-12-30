from datetime import UTC, datetime, timedelta

from app.config import settings
from app.connection_manager import manager
from app.models import Group, GroupMember, Notification, Post, Survey, User
from app.pagination import PaginationParams
from app.schemas.notification import NotificationResponse
from app.types import NotificationType, Visibility
from sqlalchemy import delete, select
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


async def get_posts(
    db: AsyncSession,
    visibility: Visibility,
    pagination_params: PaginationParams,
    user_id: int | None = None,
    group_id: int | None = None,
) -> list[Post]:
    query = select(Post).where(Post.visibility == visibility)

    if user_id is not None:
        query = query.where(Post.creator_id == user_id)

    if group_id is not None:
        query = query.where(Post.group_id == group_id)

    query = (
        query.offset((pagination_params.page - 1) * pagination_params.limit)
        .limit(pagination_params.limit)
        .options(selectinload(Post.creator))
    )

    query = query.order_by(
        Post.edited_at.desc().nulls_last(),
        Post.created_at.desc(),
    )

    result = await db.execute(query)
    return result.scalars().all()


async def get_surveys(
    db: AsyncSession,
    pagination_params: PaginationParams,
    visibility: Visibility,
    user_id: int | None = None,
    group_id: int | None = None,
) -> list[Survey]:
    query = select(Survey).where(Survey.visibility == visibility)

    if user_id is not None:
        query = query.where(Survey.creator_id == user_id)

    if group_id is not None:
        query = query.where(Survey.group_id == group_id)

    query = (
        query.offset((pagination_params.page - 1) * pagination_params.limit)
        .limit(pagination_params.limit)
        .options(selectinload(Survey.creator), selectinload(Survey.options))
    )

    query = query.order_by(
        Survey.edited_at.desc().nulls_last(),
        Survey.created_at.desc(),
    )

    result = await db.execute(query)
    return result.scalars().all()


async def insert_notification(
    db: AsyncSession,
    recipient_id: int,
    notification_type: NotificationType,
    sender_id: int | None = None,
    post_id: int | None = None,
    survey_id: int | None = None,
    group_id: int | None = None,
) -> Notification:
    new_notification = Notification(
        recipient_id=recipient_id,
        sender_id=sender_id,
        post_id=post_id,
        survey_id=survey_id,
        group_id=group_id,
        type=notification_type,
        seen_at=None,
    )
    db.add(new_notification)
    await db.commit()
    return new_notification


async def create_notification(
    db: AsyncSession,
    recipient_id: int,
    notification_type: NotificationType,
    sender_id: int | None = None,
    sender_name: str | None = None,
    post_id: int | None = None,
    group_id: int | None = None,
    group_name: str | None = None,
    survey_id: int | None = None,
) -> Notification:
    notification = await insert_notification(
        db,
        recipient_id=recipient_id,
        notification_type=notification_type,
        sender_id=sender_id,
        post_id=post_id,
        survey_id=survey_id,
        group_id=group_id,
    )

    notification_data = {
        **notification.__dict__,
        "sender_name": sender_name,
        "group_name": group_name,
        "entity_id": post_id
        if post_id is not None
        else survey_id
        if survey_id is not None
        else group_id,
        "notification_type": notification.type,
    }
    await manager.send_notification(
        NotificationResponse.model_validate(notification_data),
        recipient_id,
    )
    return notification


async def has_unread_notifications(db: AsyncSession, recipient_id: int) -> bool:
    query = select(Notification).where(
        Notification.recipient_id == recipient_id, Notification.seen_at.is_(None)
    )
    result = await db.execute(query)
    notifications = result.scalars().all()

    return list(notifications) != []


async def get_notifications(db: AsyncSession, recipient_id: int):
    result = await db.execute(
        select(Notification).where(Notification.recipient_id == recipient_id)
    )
    notifications = result.scalars().all()

    return notifications


async def cleanup_notifications(db: AsyncSession):
    cutoff_date = datetime.now(UTC) - timedelta(
        days=settings.seen_notification_lifespan_days
    )

    await db.execute(delete(Notification).where(Notification.seen_at <= cutoff_date))

    await db.commit()
