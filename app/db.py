
# from .models import *  # noqa: F401
from typing import Annotated

from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlmodel import SQLModel

DB_URL = "postgresql+asyncpg://postgres:secretkey@localhost:5432/socialmediafast"

engine = create_async_engine(DB_URL, echo=True)

async def create_tables():
    async with engine.begin() as conn:
        await conn.run_sync(SQLModel.metadata.create_all)

async def destroy_tables():
    async with engine.begin() as conn:
        await conn.run_sync(SQLModel.metadata.drop_all)

async def dispose():
    await engine.dispose()

async def get_db():
    async with AsyncSession(engine) as s:
        yield s

AsyncDatabaseDependency = Annotated[AsyncSession, Depends(get_db)]
