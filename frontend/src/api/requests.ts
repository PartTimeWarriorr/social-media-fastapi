import type { CommentSchema } from "@/types/CommentSchemas";
import type EntityType from "@/types/EntityType";
import type PostSchema from "@/types/PostSchema";

type RequestOptions = Omit<RequestInit, "body"> & {
    body?: unknown;
    requireAuth: boolean;
};

const API_URL = "http://localhost:8000";

const apiRequest = async <T>(endpoint: string, options: RequestOptions): Promise<T> => {
    const { body, headers, requireAuth, ...rest } = options;

    const requestHeaders = new Headers(headers);

    if (requestHeaders.get("Content-Type") === null) {
        requestHeaders.set("Content-Type", "application/json");
    }

    if (requireAuth) {
        const accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
            throw new Error("You need to log in first.");
        }

        requestHeaders.set("Authorization", `Bearer ${accessToken}`);
    }

    const res = await fetch(`${API_URL}${endpoint}`, {
        ...rest,
        body: body === undefined ? undefined : JSON.stringify(body),
        headers: requestHeaders,
    });

    if (!res.ok) {
        const message = await res.text();
        throw new Error(message || `Request failed ${res.status}`);
    }

    if (res.status === 204) {
        return undefined as T;
    }

    return res.json();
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

export const createComment = (id: string, entityType: EntityType, data: { content: string }) => {
    return apiRequest<CommentSchema>(`/${entityType}/${id}`, {
        method: "POST",
        body: data,
        requireAuth: true,
    });
};

export const updateComment = (id: string, data: { content: string }) => {
    return apiRequest<CommentSchema>(`/comment/${id}`, {
        method: "PATCH",
        body: data,
        requireAuth: true,
    });
};

export const deleteComment = (id: string) => {
    return apiRequest<void>(`/comment/${id}`, {
        method: "DELETE",
        requireAuth: true,
    });
};
