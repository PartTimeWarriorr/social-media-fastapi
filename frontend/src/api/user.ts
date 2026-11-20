import type { UserUpdateSchema } from "@/types/UserSchemas";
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

export const deleteUser = (id: number) => {
    return apiRequest(`/user/${id}`, {
        method: "DELETE",
        requireAuth: true,
    });
};
