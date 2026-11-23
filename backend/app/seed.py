from app.auth import get_password_hash
from app.types import Role, Visibility
from sqlalchemy import select

from .config import settings
from .db import AsyncSessionLocal
from .models import Group, GroupMember, Post, Survey, SurveyOption, User


async def create_admin():
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(User).where(User.is_admin))
        admin = result.one_or_none()

        if admin is not None:
            return

        admin = User(
            name="Admin",
            email="admin@test.com",
            password=get_password_hash(settings.admin_pass.get_secret_value()),
            is_admin=True,
        )

        db.add(admin)
        await db.commit()


async def create_data():
    async with AsyncSessionLocal() as db:
        try:
            user_1 = User(
                name="George",
                email="george@proton.com",
                password=get_password_hash("12345678"),
                is_admin=False,
            )
            user_2 = User(
                name="Ringo",
                email="ringo@proton.com",
                password=get_password_hash("87654321"),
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
                user_id=user_1.id, group_id=group.id, role=Role.OWNER
            )
            db.add(group_member)
            await db.flush()

            group = Group(
                name="Ringo's lonely hearts club band",
                creator_id=user_2.id,
                description="billy shears"
            )
            db.add(group)
            await db.flush()

            group_member = GroupMember(
                user_id=user_2.id, group_id=group.id, role=Role.OWNER
            )
            db.add(group_member)
            await db.flush()

            post_1 = Post(
                title="This is my first post",
                visibility=Visibility.PRIVATE,
                creator_id=user_1.id,
                group_id=group.id,
                content="Hello",
            )
            db.add(post_1)
            await db.flush()

            survey = Survey(
                title="Demo Survey",
                content="Which option do you prefer?",
                creator_id=user_1.id,
                visibility=Visibility.PUBLIC,
                group_id=None,
            )

            db.add(survey)
            await db.flush()

            option1 = SurveyOption(
                survey_id=survey.id,
                text="Option A",
            )

            option2 = SurveyOption(
                survey_id=survey.id,
                text="Option B",
            )

            db.add_all([option1, option2])
            await db.flush()

            await db.commit()
        except Exception:
            await db.rollback()
