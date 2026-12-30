from datetime import UTC, datetime
from typing import Annotated

from app.auth import get_current_user
from app.db import AsyncDatabaseDependency
from app.models import Group, Notification, User
from app.pagination import PaginationParams
from app.queries import has_unread_notifications
from app.schemas.notification import (
    NotificationResponse,
    ReadNotificationsRequest,
    ReadNotificationsResponse,
)
from app.schemas.user import UserPrivate
from fastapi import APIRouter, Depends
from sqlalchemy import select, update

notification_router = APIRouter(prefix="/notification", tags=["notification"])


@notification_router.get("/", response_model=list[NotificationResponse])
async def get_notifications(
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    pagination_params: PaginationParams,
    db: AsyncDatabaseDependency,
):
    result = await db.execute(
        select(
            Notification, User.name.label("sender_name"), Group.name.label("group_name")
        )
        .outerjoin(User, User.id == Notification.sender_id)
        .outerjoin(Group, Group.id == Notification.group_id)
        .where(Notification.recipient_id == current_user.id)
        .offset((pagination_params.page - 1) * pagination_params.limit)
        .limit(pagination_params.limit),
    )

    notifications = [
        NotificationResponse.model_validate(
            {
                **notification.__dict__,
                "sender_name": sender_name,
                "group_name": group_name,
                "notification_type": notification.type,
                "entity_id": notification.post_id
                if notification.post_id is not None
                else notification.survey_id
                if notification.survey_id is not None
                else notification.group_id,
            }
        )
        for notification, sender_name, group_name in result.all()
    ]
    return notifications


@notification_router.get("/has-unread")
async def has_unread(
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
):
    result = await has_unread_notifications(db, current_user.id)
    return result


@notification_router.patch("/read", response_model=ReadNotificationsResponse)
async def read_notification_batch(
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
    notification_data: ReadNotificationsRequest,
):
    read_list: list[int] = []
    for n_id in notification_data.pending_ids:
        result = await db.execute(select(Notification).where(Notification.id == n_id))
        notification = result.scalars().first()

        if notification is not None:
            await db.execute(
                update(Notification)
                .where(
                    Notification.id == n_id,
                    Notification.recipient_id == current_user.id,
                )
                .values(seen_at=datetime.now(UTC))
            )
            await db.commit()
            read_list.append(n_id)

    return ReadNotificationsResponse(read_ids=read_list)
