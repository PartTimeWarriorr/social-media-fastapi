import { API_URL, apiRequest } from "./requests";
import type { GroupSchema } from "@/types/GroupSchemas";
import type { GroupMemberSchema, GroupMembershipSchema, Role } from "@/types/GroupMemberSchemas";
import type PostSchema from "@/types/PostSchema";
import type { SurveySchema } from "@/types/SurveySchemas";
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

export const getGroupPosts = (id: number, page: number = 1, limit: number = 20) => {
    return apiRequest<PostSchema[]>(`/group/${id}/posts?page=${page}&limit=${limit}`, {
        requireAuth: true,
    });
};

export const getGroupSurveys = (id: number, page: number = 1, limit: number = 20) => {
    return apiRequest<SurveySchema[]>(`/group/${id}/surveys?page=${page}&limit=${limit}`, {
        requireAuth: true,
    });
};
