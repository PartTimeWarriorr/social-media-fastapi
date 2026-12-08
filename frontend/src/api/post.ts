import { apiRequest } from "./requests";
import type PostSchema from "@/types/PostSchema";
import { API_URL } from "./requests";
import type { CommentSchema } from "@/types/CommentSchemas";

export const getPostPictureUrl = (id: number) => {
    return `${API_URL}/post/${id}/picture`;
};

export const getPostById = (id: number) => {
    return apiRequest<PostSchema>(`/post/${id}`, {
        requireAuth: false,
    });
};

// Post
export const createPost = (data: FormData) => {
    return apiRequest<PostSchema>("/post/", {
        method: "POST",
        body: data,
        requireAuth: true,
    });
};

export const updatePost = (id: number, data: { content: string }) => {
    return apiRequest<PostSchema>(`/post/${id}`, {
        method: "PATCH",
        body: data,
        requireAuth: true,
    });
};

export const deletePost = (id: number) => {
    return apiRequest<void>(`/post/${id}`, {
        method: "DELETE",
        requireAuth: true,
    });
};

export const getPublicPosts = (page: number = 1, limit: number = 20) => {
    return apiRequest<PostSchema[]>(`/post?page=${page}&limit=${limit}`, {
        requireAuth: false,
    });
};

export const getPostComments = (id: number, page: number = 1, limit: number = 20) => {
    return apiRequest<CommentSchema[]>(`/post/${id}/comments`, {
        requireAuth: false,
    });
};
