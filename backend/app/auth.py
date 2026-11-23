from datetime import UTC, datetime, timedelta
from typing import Annotated

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jwt.exceptions import InvalidTokenError
from pwdlib import PasswordHash
from pydantic import BaseModel
from sqlmodel import select

from .config import settings
from .db import AsyncDatabaseDependency
from .models.user import User


class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    user_id: int | None = None


password_hash = PasswordHash.recommended()
DUMMY_HASH = password_hash.hash("dummy_pass")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="user/login")
oauth2_scheme_optional = OAuth2PasswordBearer(tokenUrl="user/login", auto_error=False)
CurrentUserDep = Annotated[str, Depends(oauth2_scheme)]


def verify_password(plain_pass: str, hashed_pass: str):
    return password_hash.verify(plain_pass, hashed_pass)


def get_password_hash(plain_pass: str):
    return password_hash.hash(plain_pass)


async def authenticate_user(
    username: str, password: str, db: AsyncDatabaseDependency
) -> User | None:
    result = await db.execute(select(User).where(User.name == username))
    user = result.scalars().first()

    if not user:
        verify_password(password, DUMMY_HASH)
        return None
    if not verify_password(password, user.password):
        return None
    return user


def create_access_token(data: dict) -> Token:
    to_encode = data.copy()
    to_encode.update(
        {
            "exp": datetime.now(UTC)
            + timedelta(minutes=settings.token_expires_default_minutes)
        }
    )
    encoded_jwt = jwt.encode(
        to_encode, settings.secret_key.get_secret_value(), algorithm=settings.algorithm
    )
    return encoded_jwt


async def get_current_user(
    db: AsyncDatabaseDependency, token: str = Depends(oauth2_scheme)
) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = jwt.decode(
            token,
            settings.secret_key.get_secret_value(),
            algorithms=[settings.algorithm],
        )

        user_id = payload.get("sub")
        if user_id is None:
            raise credentials_exception

        token_data = TokenData(user_id=int(user_id))
    except InvalidTokenError:
        raise credentials_exception

    result = await db.execute(select(User).where(User.id == token_data.user_id))
    user = result.scalars().first()

    if user is None:
        raise credentials_exception

    return user


async def get_current_user_optional(
    db: AsyncDatabaseDependency, token: str | None = Depends(oauth2_scheme_optional)
) -> User | None:
    if token is None:
        return None

    return await get_current_user(db, token)

    # credentials_exception = HTTPException(
    #     status_code=status.HTTP_401_UNAUTHORIZED,
    #     detail="Could not validate credentials",
    #     headers={"WWW-Authenticate": "Bearer"},
    # )

    # try:
    #     payload = jwt.decode(
    #         token,
    #         settings.secret_key.get_secret_value(),
    #         algorithms=[settings.algorithm],
    #     )
    #     username = payload.get("sub")
    #     if username is None:
    #         raise credentials_exception
    #     token_data = TokenData(username=username)
    # except InvalidTokenError:
    #     raise credentials_exception

    # result = await db.execute(select(User).where(User.name == token_data.username))
    # user = result.scalars().first()

    # if user is None:
    #     raise credentials_exception

    # return user
