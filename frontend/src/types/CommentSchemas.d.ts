import type UserSchema from "./UserSchema";

export type CommentUpdateSchema = {
    content: string;
};

export type CommentSchema = {
    id: string;
    creator: UserSchema;
    creator_id: string;
    post_id?: string;
    survey_id?: string;
    content: string;
};
