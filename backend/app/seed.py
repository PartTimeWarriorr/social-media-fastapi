from sqlalchemy import select

from ..config import settings
from .db import AsyncSessionLocal
from .models import User


async def create_admin():
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(User).where(User.is_admin))
        admin = result.one_or_none()

        if admin is not None:
            return

        admin = User(
            name="Admin",
            email="admin@test.com",
            password=settings.admin_pass,
            is_admin=True,
        )

        db.add(admin)
        await db.commit()
