from typing import Annotated

from fastapi import Depends


class FilteringQueryParams:
    def __init__(self, search: str = ""):
        self.search = search


FilteringParams = Annotated[FilteringQueryParams, Depends(FilteringQueryParams)]
