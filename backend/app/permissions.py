from typing import Optional

from schemas.user import UserPrivate

# TODO: Change when adding groups


def has_edit_permission(current_user: UserPrivate, entity_creator_id: int):
    return is_admin(current_user) or is_creator(current_user, entity_creator_id)


# TODO: Change when adding private accounts?
def has_view_permission(current_user: UserPrivate, group: Optional[str] = None):
    if group is not None:
        return is_admin(current_user) or is_group_member(current_user, group)
    else:
        return True


def is_admin(user: UserPrivate) -> bool:
    return user.is_admin


def is_creator(user: UserPrivate, entity_creator_id: int) -> bool:
    return user.id == entity_creator_id


def is_group_member(user: UserPrivate, group: str) -> bool:
    return True
