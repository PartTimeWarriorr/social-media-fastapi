from typing import Annotated

import jwt
from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jwt.exceptions import InvalidTokenError
from pwdlib import PasswordHash
from pydantic import BaseModel
from sqlmodel import select

from .dependencies import SessionDep
from .models import User


class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: str | None = None


password_hash = PasswordHash.recommended()
DUMMY_HASH = password_hash.hash("dummy_pass")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="user/login")
# CurrentUserDep = Annotated[User, oauth2_scheme]
CurrentUserDep = Annotated[str, Depends(oauth2_scheme)]

def verify_password(plain_pass: str, hashed_pass: str):
    return password_hash.verify(plain_pass, hashed_pass)

def get_password_hash(plain_pass: str):
    return password_hash.hash(plain_pass)

def authenticate_user(username: str, password: str, session: SessionDep):
    user = session.exec(
        select(User).where(
            User.name == username
        )
    ).first()

    if not user:
        verify_password(password, DUMMY_HASH)
        return False
    if not verify_password(password, user.password):
        return False
    return user
