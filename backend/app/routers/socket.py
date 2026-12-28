from app.connection_manager import manager
from app.db import AsyncDatabaseDependency
from fastapi import APIRouter, WebSocket, WebSocketDisconnect

socket_router = APIRouter(prefix="/ws")


@socket_router.websocket("/{user_id}/notifications")
async def websocket_endpoint(
    websocket: WebSocket, user_id: int, db: AsyncDatabaseDependency
):
    await manager.connect(user_id, websocket)
    try:
        while True:
            data = await websocket.receive_text()
            await websocket.send_text(f"Message received was {data}")
    except WebSocketDisconnect:
        manager.disconnect(user_id)
        await manager.send_message(f"Bye bye {user_id}", user_id)
