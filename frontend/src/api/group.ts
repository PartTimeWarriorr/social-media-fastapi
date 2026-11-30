import { API_URL, apiRequest } from "./requests";
import type { GroupSchema } from "@/types/GroupSchemas";
import type { GroupMemberSchema, GroupMembershipSchema, Role } from "@/types/GroupMemberSchemas";
export const getGroupPictureUrl = (id: number) => {
    return `${API_URL}/group/${id}/picture`;
};

export const createGroup = (data: FormData) => {
    return apiRequest<GroupSchema>("/group", {
        method: "POST",
        body: data,
        requireAuth: true,
    });
};

export const getGroup = (id: number) => {
    return apiRequest<GroupSchema>(`/group/${id}`, {
        requireAuth: true,
    });
};

export const getMemberships = () => {
    return apiRequest<GroupMembershipSchema[]>("/user/me/memberships", {
        requireAuth: true,
    });
};

export const getGroupMembership = (id: number) => {
    return apiRequest<GroupMembershipSchema>(`/group/${id}/membership`, {
        requireAuth: true,
    });
};

export const getGroupMembers = (id: number, query: string) => {
    return apiRequest<GroupMemberSchema[]>(`/group/${id}/members?search=${query}`, {
        requireAuth: true,
    });
};

export const changeGroupMemberRole = (groupId: number, userId: number, data: { role: Role }) => {
    return apiRequest<GroupMemberSchema>(`/group/${groupId}/members/${userId}`, {
        method: "PATCH",
        body: data,
        requireAuth: true,
    });
};

export const addGroupMember = (groupId: number, userId: number) => {
    return apiRequest<GroupMemberSchema>(`/group/${groupId}/members/${userId}`, {
        method: "POST",
        requireAuth: true,
    });
};

export const removeGroupMember = (groupId: number, userId: number) => {
    return apiRequest<void>(`/group/${groupId}/members/${userId}`, {
        method: "DELETE",
        requireAuth: true,
    });
};
