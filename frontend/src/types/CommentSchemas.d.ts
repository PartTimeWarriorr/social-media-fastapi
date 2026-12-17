import type UserSchema from "./UserSchemas";

export type CommentUpdateSchema = {
    content: string;
};

export type CommentSchema = {
    id: number;
    creator: UserSchema;
    creator_id: number;
    post_id?: number;
    survey_id?: number;
    content: string;
    created_at: string;
    edited_at: string?;
};
