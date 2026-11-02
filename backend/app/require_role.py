from types import Role

from auth import get_current_user
from db import AsyncDatabaseDependency
from fastapi import Depends, HTTPException
from models.group_member import GroupMember
from schemas.user import UserPrivate


def require_group_role(
    allowed_roles: list[Role],
    group_id: int,
    db: AsyncDatabaseDependency,
    current_user: UserPrivate = Depends(get_current_user),
):
    membership = (
        db.query(GroupMember)
        .filter(
            GroupMember.user_id == current_user.id, GroupMember.group_id == group_id
        )
        .first()
    )

    if membership is None:
        raise HTTPException(status_code=403, detail="Not a group member")

    if membership.role not in [r.value for r in allowed_roles]:
        raise HTTPException(status_code=403, detail="Insufficient permissions")

    return membership
