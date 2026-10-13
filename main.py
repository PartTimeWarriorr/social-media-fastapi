from contextlib import asynccontextmanager

from fastapi import FastAPI

from app import models  # noqa: F401
from app.db import create_tables, destroy_tables, dispose
from app.routers.user import user_routes


@asynccontextmanager
async def lifespan(app: FastAPI):
    await create_tables()
    yield
    # await destroy_tables()
    await dispose()

app = FastAPI(lifespan=lifespan)
app.include_router(user_routes)



