import type { CommentSchema } from "@/types/CommentSchemas";
import type EntityType from "@/types/EntityType";
import type { GroupSchema } from "@/types/GroupSchemas";
import type PostSchema from "@/types/PostSchema";
import type { SurveyOption, SurveyResultsSchema } from "@/types/SurveySchemas";
import type { SurveySchema } from "@/types/SurveySchemas";

type RequestOptions = Omit<RequestInit, "body"> & {
    body?: unknown;
    requireAuth: boolean;
};

const API_URL = "http://localhost:8000";

const apiRequest = async <T>(endpoint: string, options: RequestOptions): Promise<T> => {
    const { body, headers, requireAuth, ...rest } = options;
    const isFormData = body instanceof FormData;

    const requestHeaders = new Headers(headers);

    if (!isFormData && requestHeaders.get("Content-Type") === null) {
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
        body: bodyHelper(body),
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

const bodyHelper = (body?: unknown): BodyInit | undefined => {
    if (body === undefined) return undefined;
    if (body instanceof FormData) return body;
    return JSON.stringify(body);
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

// Comment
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

// Survey
export const createSurvey = (data: {
    title: string;
    content: string;
    options: Array<string>;
    groupId?: string;
}) => {
    return apiRequest<SurveySchema>("/survey/", {
        method: "POST",
        body: data,
        requireAuth: true,
    });
};

export const updateSurvey = (id: string, data: { content: string }) => {
    return apiRequest<SurveySchema>(`/survey/${id}`, {
        method: "PATCH",
        body: data,
        requireAuth: true,
    });
};

export const deleteSurvey = (id: string) => {
    return apiRequest<void>(`/survey/${id}`, {
        method: "DELETE",
        requireAuth: true,
    });
};

// TODO: change this to not require auth
export const getSurveyResults = (id: string) => {
    return apiRequest<SurveyResultsSchema>(`/survey/${id}/results`, {
        requireAuth: true,
    });
};

export const getSurveyOwnVote = (id: string) => {
    return apiRequest<SurveyOption>(`/survey/${id}/own-vote`, {
        requireAuth: true,
    });
};

export const voteOnSurvey = (id: string, data: { optionId: string }) => {
    return apiRequest<SurveySchema>(`/survey/${id}/vote`, {
        method: "POST",
        body: { option_id: data.optionId },
        requireAuth: true,
    });
};

export const createGroup = (data: FormData) => {
    return apiRequest<GroupSchema>("/group", {
        method: "POST",
        body: data,
        requireAuth: true,
    });
};

export const getGroup = (id: string) => {
    return apiRequest<GroupSchema>(`/group/${id}`, {
        requireAuth: true,
    });
};

export const getMemberships = () => {
    return apiRequest<GroupMemberSchema>("/user/memberships", {
        requireAuth: true,
    });
};
