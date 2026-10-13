from typing import Annotated

from fastapi import Depends, HTTPException, status
from fastapi.routing import APIRouter
from fastapi.security import OAuth2PasswordRequestForm

from ..auth import Token, authenticate_user, create_access_token, get_current_user
from ..dependencies import AsyncDatabaseDependency, DatabaseDependency
from ..models.user import User, UserCreate, UserPublic

user_routes = APIRouter(
    prefix="/user",
    tags=["user"],
)

@user_routes.get("/me", response_model=User)
def get_self(
    current_user: Annotated[User, Depends(get_current_user)]
) -> User:
    return current_user

@user_routes.get("/{user_id}", response_model=UserPublic)
def get_user_by_id(
    session: DatabaseDependency,
    user_id: int
):
    user = session.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@user_routes.post("/register", response_model=UserPublic)
def register_user(
    session: DatabaseDependency,
    user: UserCreate
):
    user_db = User.model_validate(user)
    session.add(user_db)
    session.commit()
    session.refresh(user_db)
    return user_db

@user_routes.post("/login")
async def login_for_token(
    db: AsyncDatabaseDependency,
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
# ) -> Token:
) -> Token:
    user = await authenticate_user(form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate":"Bearer"},
        )
    access_token = create_access_token(
        data={"sub":user.username}
    )

    return Token(access_token=access_token, token_type="bearer")
