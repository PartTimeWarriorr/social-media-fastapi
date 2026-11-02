from app.schemas.group import GroupCreate, GroupResponse
from fastapi import APIRouter, status

group_router = APIRouter(prefix="/group", tags=["group"])


@group_router.get("/{group_id}", response_model=GroupResponse)
async def get_group():
    pass


@group_router.post("/", response_model=GroupResponse)
async def create_group():
    pass


@group_router.post("/{group_id}/user/{user_id}", status_code=status.HTTP_201_CREATED)
async def add_user_to_group():
    pass


@group_router.patch("/{group_id}/user/{user_id}", status_code=status.HTTP_201_CREATED)
async def change_user_role():
    pass


@group_router.delete("/{group_id}/user/{user_id}", status_code=status.HTTP_202_ACCEPTED)
async def kick_user_from_group():
    pass
