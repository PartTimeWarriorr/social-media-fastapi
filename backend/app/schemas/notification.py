from datetime import datetime

from pydantic import BaseModel, ConfigDict


class NotificationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    recipient_id: int
    sender_id: int | None
    sender_name: str | None
    content: str
    created_at: datetime
    seen: bool
