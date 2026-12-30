from datetime import datetime

from app.types import NotificationType
from pydantic import BaseModel, ConfigDict


class NotificationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    recipient_id: int
    created_at: datetime
    seen_at: datetime | None
    sender_id: int | None
    sender_name: str | None
    entity_id: int | None
    group_name: str | None
    notification_type: NotificationType


class ReadNotificationsRequest(BaseModel):
    pending_ids: list[int]


class ReadNotificationsResponse(BaseModel):
    read_ids: list[int]
