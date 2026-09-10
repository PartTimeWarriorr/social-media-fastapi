from sqlmodel import SQLModel, create_engine
# from .models import *  # noqa: F401

from sqlmodel import Field

import uuid


postgresql_url = "postgresql+psycopg2://postgres:secretkey@localhost:5432/socialmediafast"

engine = create_engine(postgresql_url, echo=True)

def create_tables():
    SQLModel.metadata.create_all(engine)

def destroy_tables():
    SQLModel.metadata.drop_all(engine)

