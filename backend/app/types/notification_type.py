from enum import Enum


class NotificationType(Enum):
    POST_COMMENTED = "post_commented"
    SURVEY_COMMENTED = "survey_commented"
    ADDED_TO_GROUP = "added_to_group"
