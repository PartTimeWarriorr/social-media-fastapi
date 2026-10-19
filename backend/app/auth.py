from datetime import datetime, timedelta, timezone
from typing import Annotated

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jwt.exceptions import InvalidTokenError
from pwdlib import PasswordHash
from pydantic import BaseModel
from sqlmodel import select

from .db import AsyncDatabaseDependency
from .models.user import User


class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: str | None = None


password_hash = PasswordHash.recommended()
DUMMY_HASH = password_hash.hash("dummy_pass")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="user/login")
CurrentUserDep = Annotated[str, Depends(oauth2_scheme)]
EXPIRES_DEFAULT_MINUTES = 30
SECRET_KEY = "af9d7af05e7ec3d414549a9e595c35f1e01859f662d115e632f9d92dc259c6b2"
ALGORITHM = "HS256"

def verify_password(plain_pass: str, hashed_pass: str):
    return password_hash.verify(plain_pass, hashed_pass)

def get_password_hash(plain_pass: str):
    return password_hash.hash(plain_pass)

async def authenticate_user(
    username: str, password: str, db: AsyncDatabaseDependency
) -> User | None:
    result = await db.execute(
        select(User).where(
            User.name == username
        )
    )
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
        {"exp": datetime.now(timezone.utc) + timedelta(minutes=EXPIRES_DEFAULT_MINUTES)}
    )
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(
        db: AsyncDatabaseDependency, token: str = Depends(oauth2_scheme)
    ):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"}
    )

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username = payload.get("sub")
        if username is None:
            raise credentials_exception
        token_data = TokenData(username=username)
    except InvalidTokenError:
        raise credentials_exception

    result = await db.execute(
        select(User).where(
            User.name == token_data.username
        )
    )
    user = result.scalars().first()

    if user is None:
        raise credentials_exception

    return user



