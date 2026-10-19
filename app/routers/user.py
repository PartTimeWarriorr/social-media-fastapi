from typing import Annotated

from fastapi import Depends, HTTPException, status
from fastapi.routing import APIRouter
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from ..auth import (
    Token,
    authenticate_user,
    create_access_token,
    get_current_user,
    get_password_hash,
)
from ..db import AsyncDatabaseDependency
from ..models.post import Post
from ..models.user import User
from ..schemas.user import UserCreate, UserPrivate, UserPublic, UserUpdate

user_routes = APIRouter(
    prefix="/user",
    tags=["user"],
)


@user_routes.get("/me", response_model=UserPrivate)
def get_self(
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
) -> UserPrivate:
    return current_user


@user_routes.get("/{user_id}", response_model=UserPublic)
async def get_user_by_id(user_id: int, db: AsyncDatabaseDependency) -> UserPublic:
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalars().first()

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No user with id {user_id} found.",
        )

    return user


@user_routes.patch("/{user_id}", response_model=UserPrivate)
async def update_user(
    user_id: int,
    user_dict: UserUpdate,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
) -> UserPrivate:
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalars().first()

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No user with id {user_id} found.",
        )

    if current_user.id != user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, details="Cannot update user."
        )

    update_data = user_dict.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(user, field, value)

    await db.commit()
    await db.refresh(user, attribute_names=["posts"])
    return user


@user_routes.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user(
    user_id: int,
    current_user: Annotated[UserPrivate, Depends(get_current_user)],
    db: AsyncDatabaseDependency,
):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalars().first()

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No user with id {user_id} found.",
        )

    if current_user.id != user.id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Cannot delete user."
        )

    await db.delete(user)
    await db.commit()
    await db.refresh()


@user_routes.post(
    "/register", response_model=UserPrivate, status_code=status.HTTP_201_CREATED
)
async def register_user(
    user_dict: UserCreate, db: AsyncDatabaseDependency
) -> UserPrivate:
    result = await db.execute(select(User).where(User.name == user_dict.name))
    existing_user = result.scalars().first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this username already exists",
        )

    result = await db.execute(select(User).where(User.email == user_dict.email))
    existing_email = result.scalars().first()
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email already exists",
        )

    new_user = User(
        name=user_dict.name,
        email=user_dict.email,
        password=get_password_hash(user_dict.password),
    )

    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)
    return new_user


@user_routes.post("/login")
async def login_for_token(
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
    db: AsyncDatabaseDependency,
) -> Token:
    user: User | None = await authenticate_user(
        form_data.username, form_data.password, db
    )
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(data={"sub": user.name})

    return Token(access_token=access_token, token_type="bearer")
