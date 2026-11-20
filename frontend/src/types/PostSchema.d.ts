import type UserSchema from "./UserSchemas";

type PostSchema = {
    id: string;
    title: string;
    content: string;
    creator_id: string;
    creator: UserSchema;
    created_at: string;
    image_file: string;
};

export default PostSchema;
