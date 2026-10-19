from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app import models  # noqa: F401
from app.db import create_tables, dispose
from app.routers.post import post_routes
from app.routers.user import user_routes


@asynccontextmanager
async def lifespan(_app: FastAPI):
    await create_tables()
    yield
    # await destroy_tables()
    await dispose()


app = FastAPI(lifespan=lifespan)
app.include_router(user_routes)
app.include_router(post_routes)


@app.exception_handler(StarletteHTTPException)
def general_http_exception_handler(request: Request, exception: StarletteHTTPException):
    message = exception.detail if exception.detail else "An error occurred."

    return JSONResponse(
        status_code=exception.status_code,
        content={"detail": message},
    )
