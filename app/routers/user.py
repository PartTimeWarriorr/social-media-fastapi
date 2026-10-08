from typing import Annotated

from fastapi import Depends, HTTPException
from fastapi.routing import APIRouter
from fastapi.security import OAuth2PasswordRequestForm

from ..auth import CurrentUserDep, Token, TokenData
from ..dependencies import SessionDep
from ..models.user import User, UserCreate, UserPublic

user_routes = APIRouter(
    prefix="/user",
    tags=["user"],
)

@user_routes.get("/me", response_model=User)
def get_current_user(
    token: CurrentUserDep
) -> User:
    return User(email="email1", name="ime", id=123, password="secret")

@user_routes.get("/{user_id}", response_model=UserPublic)
def get_user(
    session: SessionDep,
    user_id: int
):
    user = session.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@user_routes.post("/register", response_model=UserPublic)
def register_user(
    session: SessionDep,
    user: UserCreate
):
    user_db = User.model_validate(user)
    session.add(user_db)
    session.commit()
    session.refresh(user_db)
    return user_db

@user_routes.post("/login")
async def login_for_token(
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
# ) -> Token:
) -> str:
    # user = 
    return "this is a token"

# @user_routes.get("/me", response_model=UserPublic)
# def get_user_me(
#     user: CurrentUserDep
# ):
#     return user


