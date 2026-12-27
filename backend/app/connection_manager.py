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
        await websocket.send_text(message)


manager = ConnectionManager()
