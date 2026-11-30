import type { UserSchema, UserUpdateSchema } from "@/types/UserSchemas";
import { API_URL, apiRequest } from "./requests";

export const getUserPictureUrl = (id: number) => {
    return `${API_URL}/user/${id}/picture`;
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

export const getUsers = (query: string) => {
    return apiRequest<UserSchema[]>(`/user?search=${query}`, {
        requireAuth: false,
    });
};
