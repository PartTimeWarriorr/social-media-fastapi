import asyncio

from app.db import AsyncSessionLocal
from app.queries import cleanup_notifications


async def notification_cleanup_task():
    while True:
        try:
            async with AsyncSessionLocal() as db:
                await cleanup_notifications(db)
        except Exception as e:
            print(f"Notification cleanup failed: {e}")
        await asyncio.sleep(24 * 60 * 60)
