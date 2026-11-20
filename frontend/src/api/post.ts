import { apiRequest } from "./requests";
import type PostSchema from "@/types/PostSchema";
import { API_URL } from "./requests";

export const getPostPictureUrl = (id: number) => {
    return `${API_URL}/post/${id}/picture`;
};

// Post
export const createPost = (data: FormData) => {
    return apiRequest<PostSchema>("/post/", {
        method: "POST",
        body: data,
        requireAuth: true,
    });
};

export const updatePost = (id: string, data: { title: string; content: string }) => {
    return apiRequest<PostSchema>(`/post/${id}`, {
        method: "PATCH",
        body: data,
        requireAuth: true,
    });
};

export const deletePost = (id: string) => {
    return apiRequest<void>(`/post/${id}`, {
        method: "DELETE",
        requireAuth: true,
    });
};
