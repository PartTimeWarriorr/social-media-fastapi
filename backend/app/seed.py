import random
from pathlib import Path

from app.auth import get_password_hash
from app.image_utils import ImageType, process_image
from app.types import Role, Visibility
from PIL import Image, ImageOps, UnidentifiedImageError
from sqlalchemy import select
from starlette.concurrency import run_in_threadpool

from .config import settings
from .db import AsyncSessionLocal
from .models import Group, GroupMember, Post, Survey, SurveyOption, User

post_title: list[str] = [
    "This is my confession...",
    "I have to make a statement about this",
    "Many people don't know this!",
    "I (45M) just found out about this!",
    "Hello, internet",
]

post_contents: list[str] = [
    "This is an epic James moment",
    "The revolution will not be televised.",
    "67!",
    "The working class will prevail.",
    "Go watch Obsession in theatres this August",
    "My guide to venusian shrimp farming:",
]

survey_questions: list[str] = [
    "What do you think about this?",
    "What is your opinion on the stock market?",
    "What's your favorite color?",
]

user_ids: list[int] = []
post_ids: list[int] = []
survey_ids: list[int] = []

MEDIA_FOLDER_NAME = "example_media"
example_media_folder = Path.cwd() / MEDIA_FOLDER_NAME
example_media_paths: list[Path] = [c for c in example_media_folder.iterdir()]


def get_random_media_path() -> Path:
    return random.choice(example_media_paths)


async def save_image(image_name: Path, image_type: ImageType) -> str:
    image_bytes = image_name.read_bytes()
    try:
        filename = await run_in_threadpool(
            process_image, content=image_bytes, image_type=image_type
        )
    except UnidentifiedImageError:
        raise UnidentifiedImageError
    return filename


def get_random_question() -> str:
    return random.choice(survey_questions)


def get_random_title() -> str:
    return random.choice(post_title)


def get_random_content() -> str:
    return random.choice(post_contents)


def get_random_user_id() -> int:
    return random.choice(user_ids)


async def create_admin():
    async with AsyncSessionLocal() as db:
        try:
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
            user_ids.append(admin.id)
        except Exception:
            await db.rollback()


async def create_users():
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
            user_3 = User(
                name="Paul",
                email="paul@gmail.com",
                password=get_password_hash("12345678"),
                is_admin=False,
            )
            user_4 = User(
                name="John",
                email="john@hotmail.com",
                password=get_password_hash("12345678"),
                is_admin=False,
            )
            user_5 = User(
                name="Jensen Huang",
                email="jensenthegoat@nvidia.com",
                password=get_password_hash("12345678"),
                is_admin=False,
            )
            db.add(user_1)
            db.add(user_2)
            db.add(user_3)
            db.add(user_4)
            db.add(user_5)

            await db.commit()
            user_ids.append(user_1.id)
            user_ids.append(user_2.id)
            user_ids.append(user_3.id)
            user_ids.append(user_4.id)
            user_ids.append(user_5.id)
        except Exception:
            await db.rollback()


async def create_posts():
    async with AsyncSessionLocal() as db:
        try:
            for i in range(30):
                uid = get_random_user_id()
                title = get_random_title()
                content = get_random_content()

                path = None
                filename = None
                if i == 1:
                    path = get_random_media_path()
                    filename = await save_image(path, ImageType.POST_IMAGE)

                post = Post(
                    title=title,
                    content=content,
                    visibility=Visibility.PUBLIC,
                    creator_id=uid,
                    image_file=filename,
                )
                db.add(post)

                await db.flush()
                post_ids.append(post.id)
            await db.commit()
        except Exception:
            await db.rollback()


# async def create_surveys():
#     async with AsyncSessionLocal() as db:
#         try:
#             for _ in range(10):
#                 uid = get_random_user_id()
#                 question = get_random_question()
#                 content = get_random_content()

#         except Exception:
#             await db.rollback()


# async def create_groups():
#     async with AsyncSessionLocal() as db:
#         try:
#             pass
#         except Exception:
#             await db.rollback()


# async def create_comments():
#     async with AsyncSessionLocal() as db:
#         try:
#             pass
#         except Exception:
#             await db.rollback()


# async def create_data():
#     async with AsyncSessionLocal() as db:
#         try:
#             user_1 = User(
#                 name="George",
#                 email="george@proton.com",
#                 password=get_password_hash("12345678"),
#                 is_admin=False,
#             )
#             user_2 = User(
#                 name="Ringo",
#                 email="ringo@proton.com",
#                 password=get_password_hash("87654321"),
#                 is_admin=False,
#             )
#             db.add(user_1)
#             db.add(user_2)
#             await db.flush()

#             group = Group(
#                 name="George's group",
#                 creator_id=user_1.id,
#                 description="This is a very detailed description.",
#             )
#             db.add(group)
#             await db.flush()

#             group_member = GroupMember(
#                 user_id=user_1.id, group_id=group.id, role=Role.OWNER
#             )
#             db.add(group_member)
#             await db.flush()

#             group = Group(
#                 name="Ringo's lonely hearts club band",
#                 creator_id=user_2.id,
#                 description="billy shears",
#             )
#             db.add(group)
#             await db.flush()

#             group_member = GroupMember(
#                 user_id=user_2.id, group_id=group.id, role=Role.OWNER
#             )
#             db.add(group_member)
#             await db.flush()

#             post_1 = Post(
#                 title="This is my first post",
#                 visibility=Visibility.PRIVATE,
#                 creator_id=user_1.id,
#                 group_id=group.id,
#                 content="Hello",
#             )
#             db.add(post_1)
#             await db.flush()

#             survey = Survey(
#                 title="Demo Survey",
#                 content="Which option do you prefer?",
#                 creator_id=user_1.id,
#                 visibility=Visibility.PUBLIC,
#                 group_id=None,
#             )

#             db.add(survey)
#             await db.flush()

#             option1 = SurveyOption(
#                 survey_id=survey.id,
#                 text="Option A",
#             )

#             option2 = SurveyOption(
#                 survey_id=survey.id,
#                 text="Option B",
#             )

#             db.add_all([option1, option2])
#             await db.flush()

#             await db.commit()
#         except Exception:
#             await db.rollback()
