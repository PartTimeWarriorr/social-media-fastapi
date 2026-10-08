from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.db import create_tables, destroy_tables
from app.routers.user import user_routes


@asynccontextmanager
async def lifespan(app: FastAPI):
    create_tables()
    yield
    destroy_tables()

app = FastAPI(lifespan=lifespan)
app.include_router(user_routes)



