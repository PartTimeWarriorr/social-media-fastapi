import os
from pathlib import Path
from typing import Annotated

from app.config import settings
from app.image_utils import cleanup_all_images
from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase

engine = create_async_engine(
    settings.db_url,
)

AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


class Base(DeclarativeBase):
    pass


async def get_db():
    async with AsyncSessionLocal() as session:
        yield session


async def create_tables():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


async def delete_tables():
    await cleanup_all_images()
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)


async def dispose():
    await engine.dispose()


AsyncDatabaseDependency = Annotated[AsyncSession, Depends(get_db)]
