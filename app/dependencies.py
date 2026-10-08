from typing import Annotated

from fastapi import Depends
from sqlmodel import Session

from .db import engine


def get_session():
    with Session(engine) as s:
        yield s

SessionDep = Annotated[Session, Depends(get_session)]

