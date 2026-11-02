from app.schemas.group import GroupCreate, GroupResponse
from app.schemas.user import UserPublic
from fastapi import APIRouter, status

group_router = APIRouter(prefix="/group", tags=["group"])


@group_router.get("/{group_id}", response_model=GroupResponse)
async def get_group():
    pass


@group_router.post("/", response_model=GroupResponse)
async def create_group():
    pass


@group_router.patch("/{group_id}", response_model=GroupResponse)
async def update_group():
    pass


@group_router.delete("/{group_id}", status_code=status.HTTP_202_ACCEPTED)
async def delete_group():
    pass


@group_router.get("/{group_id}/members", response_model=list[UserPublic])
async def get_group_members():
    pass


@group_router.post("/{group_id}/members/{user_id}", status_code=status.HTTP_201_CREATED)
async def add_member():
    pass


@group_router.patch(
    "/{group_id}/members/{user_id}", status_code=status.HTTP_201_CREATED
)
async def change_member_role():
    pass


@group_router.delete(
    "/{group_id}/members/{user_id}", status_code=status.HTTP_202_ACCEPTED
)
async def remove_member():
    pass
