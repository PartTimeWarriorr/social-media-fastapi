import type { UserStatsSchema, UserSchema, UserUpdateSchema } from "@/types/UserSchemas";
import { API_URL, apiRequest } from "./requests";
import type PostSchema from "@/types/PostSchema";
import type { SurveySchema } from "@/types/SurveySchemas";

export const getUserPictureUrl = (id: number) => {
    return `${API_URL}/user/${id}/picture`;
};

export const getUserById = (id: number) => {
    return apiRequest<UserSchema>(`/user/${id}`, {
        requireAuth: false,
    });
};

export const updateUser = (id: number, data: UserUpdateSchema) => {
    return apiRequest(`/user/${id}`, {
        method: "PATCH",
        requireAuth: true,
        body: data,
    });
};

export const updateUserPicture = (id: number, data: FormData) => {
    return apiRequest(`/user/${id}/picture`, {
        method: "PATCH",
        requireAuth: true,
        body: data,
    });
};

export const deleteUserPicture = (id: number) => {
    return apiRequest(`/user/${id}/picture`, {
        method: "DELETE",
        requireAuth: true,
    });
};

export const deleteUser = (id: number) => {
    return apiRequest(`/user/${id}`, {
        method: "DELETE",
        requireAuth: true,
    });
};

export const getUsers = (query: string, page: number = 1, limit: number = 20) => {
    return apiRequest<UserSchema[]>(`/user?search=${query}&page=${page}&limit=${limit}`, {
        requireAuth: false,
    });
};

export const getUserPosts = (id: number, page: number = 1, limit: number = 20) => {
    return apiRequest<PostSchema[]>(`/user/${id}/posts?page=${page}&limit=${limit}`, {
        requireAuth: false,
    });
};

export const getUserSurveys = (id: number, page: number = 1, limit: number = 20) => {
    return apiRequest<SurveySchema[]>(`/user/${id}/surveys?page=${page}&limit=${limit}`, {
        requireAuth: false,
    });
};

export const getUserStats = (id: number) => {
    return apiRequest<UserStatsSchema>(`/user/${id}/stats`, {
        requireAuth: false,
    });
};
