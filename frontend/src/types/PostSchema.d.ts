import type UserSchema from "./UserSchemas";

type PostSchema = {
    id: number;
    title: string;
    content: string;
    creator_id: number;
    creator: UserSchema;
    created_at: string;
    edited_at: string?;
    image_file: string;
};

export default PostSchema;
