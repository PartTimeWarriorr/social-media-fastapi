from sqlalchemy import select

from ..config import settings
from .db import AsyncSessionLocal
from .models import Comment, Group, GroupMember, Post, Survey, SurveyOption, User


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


async def create_data():
    async with AsyncSessionLocal() as db:
        user_1 = User(
            name="George",
            email="george@proton.com",
            password="12345678",
            is_admin=False,
        )
        user_2 = User(
            name="Ringo",
            email="ringo@proton.com",
            password="87654321",
            is_admin=False,
        )
        db.add(user_1)
        db.add(user_2)
        await db.flush()

        group = Group(
            name="George's group",
            creator_id=user_1.id,
            description="This is a very detailed description.",
        )
        db.add(group)
        await db.flush()

        group_member = GroupMember(
            user_id=user_1.id
        )

        # post_1 = Post(
        #     name="This is my first post",

        # )
