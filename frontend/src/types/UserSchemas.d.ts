export type UserSchema = {
    id: string;
    name: string;
    biography: string;
    image_file: string;
    image_path: string;
};

export type UserUpdateSchema = {
    name?: string;
    email?: string;
    biography?: string;
}