from fastapi.testclient import TestClient
from main import app


def test_websocket():
    client = TestClient(app)
    with client.websocket_connect("/ws/1/notifications") as websocket:
        data = websocket.receive_text()
        assert data == "Hello"
