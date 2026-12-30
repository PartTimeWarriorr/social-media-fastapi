from app.schemas.notification import NotificationResponse
from fastapi import WebSocket


class ConnectionManager:
    active_connections: dict[int, WebSocket]

    def __init__(self):
        self.active_connections = {}

    async def connect(self, id: int, websocket: WebSocket):
        await websocket.accept()
        self.active_connections[id] = websocket

    def disconnect(self, id: int):
        self.active_connections.pop(id)

    async def send_message(self, message: str, id: int):
        websocket = self.active_connections.get(id)
        if websocket is not None:
            await websocket.send_text(message)

    async def send_notification(self, notification: NotificationResponse, id: int):
        websocket = self.active_connections.get(id)
        if websocket is not None:
            await websocket.send_json(notification.model_dump(mode="json"))


manager = ConnectionManager()
