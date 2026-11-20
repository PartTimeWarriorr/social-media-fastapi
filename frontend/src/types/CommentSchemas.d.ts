import type UserSchema from "./UserSchemas";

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
