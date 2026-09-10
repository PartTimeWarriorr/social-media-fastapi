from fastapi.routing import APIRouter
from fastapi import HTTPException
from ..models.user import UserCreate, User, UserPublic
from ..dependencies import SessionDep

user_routes = APIRouter(
    prefix="/user",
    tags=["user"],
)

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
