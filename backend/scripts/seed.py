import asyncio
import random
from pathlib import Path
from typing import TypedDict

from app.auth import get_password_hash
from app.config import settings
from app.db import AsyncSessionLocal
from app.image_utils import ImageType, process_image
from app.models import Comment, Group, GroupMember, Post, Survey, SurveyOption, User
from app.models.associations import user_survey_option
from app.types import Role, Visibility
from PIL import UnidentifiedImageError
from sqlalchemy import select
from starlette.concurrency import run_in_threadpool


class UserInfo(TypedDict):
    id: int
    name: str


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

survey_options: list[str] = ["Positive opinion", "Negative opinion", "Indifferent"]

group_descriptions: list[str] = [
    "This is a very important group.",
    "This group is for cat images.",
]

comment_contents: list[str] = [
    "I completely agree!",
    "This is an interesting perspective.",
    "I never thought about it this way.",
    "Absolutely!",
    "Can you elaborate on this?",
    "This deserves more attention.",
    "I respectfully disagree.",
    "Great post!",
    "Thanks for sharing!",
    "Interesting...",
]

MEDIA_FOLDER_NAME = "example_media"
example_media_folder = Path.cwd() / MEDIA_FOLDER_NAME
example_media_paths: list[Path] = [c for c in example_media_folder.iterdir()]


async def get_group_memberships() -> list[GroupMember]:
    async with AsyncSessionLocal() as db:
        result = await db.execute(
            select(GroupMember)
            .join(User)
            .where(GroupMember.user_id == User.id)
            .where(
                User.email.in_(
                    [
                        "george@proton.com",
                        "ringo@proton.com",
                        "paul@gmail.com",
                        "john@hotmail.com",
                        "jensenthegoat@nvidia.com",
                    ]
                )
            )
        )

        return list(result.scalars().all())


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


def get_random_group_description() -> str:
    return random.choice(group_descriptions)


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
        except Exception:
            await db.rollback()


async def create_users() -> list[UserInfo]:
    async with AsyncSessionLocal() as db:
        try:
            users = [
                User(
                    name="George",
                    email="george@proton.com",
                    password=get_password_hash("12345678"),
                    is_admin=False,
                ),
                User(
                    name="Ringo",
                    email="ringo@proton.com",
                    password=get_password_hash("87654321"),
                    is_admin=False,
                ),
                User(
                    name="Paul",
                    email="paul@gmail.com",
                    password=get_password_hash("12345678"),
                    is_admin=False,
                ),
                User(
                    name="John",
                    email="john@hotmail.com",
                    password=get_password_hash("12345678"),
                    is_admin=False,
                ),
                User(
                    name="Jensen Huang",
                    email="jensenthegoat@nvidia.com",
                    password=get_password_hash("12345678"),
                    is_admin=False,
                ),
            ]
            db.add_all(users)
            await db.commit()

            return [{"id": u.id, "name": u.name} for u in users]
        except Exception:
            await db.rollback()


async def create_public_posts(
    user_ids: list[int], amount: int = 30, posts_with_images: int = 5
) -> int:
    async with AsyncSessionLocal() as db:
        try:
            image_post_indices = set(random.sample(range(amount), k=posts_with_images))
            posts: list[Post] = []
            for i in range(amount):
                uid = random.choice(user_ids)
                title = get_random_title()
                content = get_random_content()

                path = None
                filename = None
                if i in image_post_indices:
                    path = get_random_media_path()
                    filename = await save_image(path, ImageType.POST_IMAGE)

                post = Post(
                    title=title,
                    content=content,
                    visibility=Visibility.PUBLIC,
                    creator_id=uid,
                    image_file=filename,
                )
                posts.append(post)
                # db.add(post)

                # await db.flush()
            db.add_all(posts)
            await db.commit()
            return [p.id for p in posts]
        except Exception:
            await db.rollback()


async def create_private_posts(
    group_members: list[GroupMember], amount: int = 10
) -> int:
    async with AsyncSessionLocal() as db:
        try:
            posts: list[Post] = []
            for _ in range(amount):
                member = random.choice(group_members)
                title = get_random_title()
                content = get_random_content()
                post = Post(
                    title=title,
                    content=content,
                    visibility=Visibility.PRIVATE,
                    group_id=member.group_id,
                    creator_id=member.user_id,
                    image_file=None,
                )
                posts.append(post)

            db.add_all(posts)
            await db.commit()
            return [p.id for p in posts]
        except Exception:
            await db.rollback()


async def create_surveys(user_ids: list[int], amount: int = 10) -> list[int]:
    async with AsyncSessionLocal() as db:
        try:
            survey_ids: list[int] = []

            for _ in range(amount):
                survey = Survey(
                    title=get_random_question(),
                    content=get_random_content(),
                    creator_id=random.choice(user_ids),
                    group_id=None,
                    visibility=Visibility.PUBLIC,
                )

                db.add(survey)
                await db.flush()

                survey_ids.append(survey.id)

                options = [
                    SurveyOption(
                        survey_id=survey.id,
                        text=option,
                    )
                    for option in survey_options
                ]

                db.add_all(options)

            await db.commit()
            return survey_ids

        except Exception:
            await db.rollback()
            raise


async def create_groups(users: list[UserInfo]) -> list[GroupMember]:
    async with AsyncSessionLocal() as db:
        try:
            memberships: list[GroupMember] = []
            for user in users:
                user_name = user.get("name")
                uid = user.get("id")
                description = get_random_group_description()
                new_group = Group(
                    name=f"{user_name}'s group",
                    description=description,
                    image_file=None,
                    creator_id=uid,
                )
                db.add(new_group)

                await db.flush()

                new_group_member = GroupMember(
                    user_id=uid, group_id=new_group.id, role=Role.OWNER
                )
                db.add(new_group_member)

                await db.flush()
                memberships.append(new_group_member)

            await db.commit()
            return memberships
        except Exception:
            await db.rollback()


async def create_comments(
    user_ids: list[int],
    post_ids: list[int],
    survey_ids: list[int],
    amount: int = 50,
):
    async with AsyncSessionLocal() as db:
        try:
            parents = [
                *[("post", post_id) for post_id in post_ids],
                *[("survey", survey_id) for survey_id in survey_ids],
            ]

            if not parents:
                raise ValueError("No posts or surveys available for comments.")

            comments: list[Comment] = []

            for _ in range(amount):
                parent_type, parent_id = random.choice(parents)

                comment = Comment(
                    content=random.choice(comment_contents),
                    creator_id=random.choice(user_ids),
                    post_id=parent_id if parent_type == "post" else None,
                    survey_id=parent_id if parent_type == "survey" else None,
                )

                comments.append(comment)

            db.add_all(comments)
            await db.commit()

        except Exception:
            await db.rollback()
            raise


async def create_survey_votes(
    user_ids: list[int],
    survey_ids: list[int],
    amount: int = 50,
) -> int:
    if not user_ids or not survey_ids or amount <= 0:
        return 0

    async with AsyncSessionLocal() as db:
        try:
            result = await db.execute(
                select(SurveyOption).where(SurveyOption.survey_id.in_(survey_ids))
            )
            options = result.scalars().all()

            options_by_survey: dict[int, list[int]] = {}
            for option in options:
                options_by_survey.setdefault(option.survey_id, []).append(option.id)

            available_surveys = [
                survey_id
                for survey_id in survey_ids
                if options_by_survey.get(survey_id)
            ]

            if not available_surveys:
                return 0

            votes = []
            voted_users_by_survey: dict[int, set[int]] = {}

            for _ in range(amount):
                survey_id = random.choice(available_surveys)

                available_voters = [
                    user_id
                    for user_id in user_ids
                    if user_id not in voted_users_by_survey.get(survey_id, set())
                ]

                if not available_voters:
                    continue

                user_id = random.choice(available_voters)
                option_id = random.choice(options_by_survey[survey_id])

                votes.append(
                    {
                        "user_id": user_id,
                        "survey_id": survey_id,
                        "option_id": option_id,
                    }
                )

                voted_users_by_survey.setdefault(survey_id, set()).add(user_id)

            if votes:
                await db.execute(user_survey_option.insert(), votes)

            await db.commit()
            return len(votes)

        except Exception:
            await db.rollback()
            raise


async def seed():
    try:
        # Users
        await create_admin()
        users = await create_users()
        user_ids = [u.get("id") for u in users]

        # Some public content
        public_post_ids = await create_public_posts(user_ids)
        survey_ids = await create_surveys(user_ids)

        # Groups
        memberships = await create_groups(users)

        # Some private content
        private_post_ids = await create_private_posts(memberships)
        post_ids = public_post_ids + private_post_ids

        # Some comments
        await create_comments(user_ids, post_ids, survey_ids)

        # Some survey votes
        await create_survey_votes(user_ids, survey_ids)
    except Exception as e:
        print(e)


if __name__ == "__main__":
    asyncio.run(seed())
