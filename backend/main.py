import asyncio
from contextlib import asynccontextmanager

from app.db import create_tables, delete_tables, dispose  # noqa: F401
from app.models import Post, Survey, SurveyOption, User  # noqa: F401
from app.routers.comment import comment_router
from app.routers.group import group_router
from app.routers.notification import notification_router
from app.routers.post import post_router
from app.routers.socket import socket_router
from app.routers.survey import survey_router
from app.routers.user import user_router
from app.tasks import notification_cleanup_task
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from scripts.seed import create_admin, create_users
from starlette.exceptions import HTTPException as StarletteHTTPException


@asynccontextmanager
async def lifespan(_app: FastAPI):
    task = asyncio.create_task(notification_cleanup_task())
    # await delete_tables()
    await dispose()
    await create_tables()

    # await create_admin()
    # await create_data()
    # await create_admin()
    # await create_users()
    # await create_posts()

    yield

    task.cancel()

    try:
        await task
    except asyncio.CancelledError:
        pass


app = FastAPI(lifespan=lifespan)

app.include_router(user_router)
app.include_router(post_router)
app.include_router(survey_router)
app.include_router(comment_router)
app.include_router(group_router)
app.include_router(socket_router)
app.include_router(notification_router)

app.mount("/media", StaticFiles(directory="media"), name="media")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True,
)


@app.exception_handler(StarletteHTTPException)
def general_http_exception_handler(request: Request, exception: StarletteHTTPException):
    message = exception.detail if exception.detail else "An error occurred."

    return JSONResponse(
        status_code=exception.status_code,
        content={"detail": message},
    )
