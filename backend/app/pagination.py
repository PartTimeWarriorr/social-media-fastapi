from typing import Annotated

from fastapi import Depends


class PaginationQueryParams:
    def __init__(self, page: int = 1, limit: int = 20):
        self.page = page
        self.limit = limit


PaginationParams = Annotated[PaginationQueryParams, Depends(PaginationQueryParams)]
