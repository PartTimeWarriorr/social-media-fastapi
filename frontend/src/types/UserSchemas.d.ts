export type UserSchema = {
    id: number;
    name: string;
    biography: string;
    image_file: string;
    image_path: string;
};

export type UserUpdateSchema = {
    name?: string;
    email?: string;
    biography?: string;
};

export type UserStatsSchema = {
    posts_created: number;
    surveys_created: number;
    comments_created: number;
    survey_responses: number;
};
