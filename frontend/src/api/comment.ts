import { apiRequest } from "./requests";
import type { CommentSchema } from "@/types/CommentSchemas";
import type EntityType from "@/types/EntityType";

// Comment
export const createComment = (id: number, entityType: EntityType, data: { content: string }) => {
    return apiRequest<CommentSchema>(`/${entityType}/${id}`, {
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
