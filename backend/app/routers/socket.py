from app.connection_manager import manager
from fastapi import APIRouter, WebSocket, WebSocketDisconnect

socket_router = APIRouter(prefix="/ws")


@socket_router.websocket("/{user_id}/notifications")
async def websocket_endpoint(websocket: WebSocket, user_id: int):
    await manager.connect(user_id, websocket)
    try:
        # while True:
        await manager.send_message("Hello", user_id)
    except WebSocketDisconnect:
        manager.disconnect(user_id)
        await manager.send_message(f"Bye bye {user_id}", user_id)
