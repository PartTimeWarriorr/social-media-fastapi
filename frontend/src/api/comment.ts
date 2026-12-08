import { apiRequest } from "./requests";
import type { CommentSchema } from "@/types/CommentSchemas";
import type EntityType from "@/types/EntityType";

// Comment
export const createComment = (id: number, entityType: EntityType, data: { content: string }) => {
    return apiRequest<CommentSchema>(`/${entityType}/${id}/comments`, {
        method: "POST",
        body: data,
        requireAuth: true,
    });
};

export const updateComment = (id: number, data: { content: string }) => {
    return apiRequest<CommentSchema>(`/comment/${id}`, {
        method: "PATCH",
        body: data,
        requireAuth: true,
    });
};

export const deleteComment = (id: number) => {
    return apiRequest<void>(`/comment/${id}`, {
        method: "DELETE",
        requireAuth: true,
    });
};

export const getComments = (
    id: number,
    entityType: EntityType,
    page: number = 1,
    limit: number = 20,
) => {
    return apiRequest<CommentSchema[]>(
        `/${entityType}/${id}/comments?page=${page}&limit=${limit}`,
        {
            requireAuth: false,
        },
    );
};
