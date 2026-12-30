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
    });
};

export const getGroup = (id: number) => {
    return apiRequest<GroupSchema>(`/group/${id}`, {});
};

export const getMemberships = () => {
    return apiRequest<GroupMembershipSchema[]>("/user/me/memberships", {
    });
};

export const getGroupMembership = (id: number) => {
    return apiRequest<GroupMembershipSchema>(`/group/${id}/membership`, {
    });
};

export const getGroupMembers = (id: number, query: string) => {
    return apiRequest<GroupMemberSchema[]>(`/group/${id}/members?search=${query}`, {
    });
};

export const changeGroupMemberRole = (groupId: number, userId: number, data: { role: Role }) => {
    return apiRequest<GroupMemberSchema>(`/group/${groupId}/members/${userId}`, {
        method: "PATCH",
        body: data,
    });
};

export const addGroupMember = (groupId: number, userId: number) => {
    return apiRequest<GroupMemberSchema>(`/group/${groupId}/members/${userId}`, {
        method: "POST",
    });
};

export const removeGroupMember = (groupId: number, userId: number) => {
    return apiRequest<void>(`/group/${groupId}/members/${userId}`, {
        method: "DELETE",
    });
};

export const getGroupPosts = (id: number, page: number = 1, limit: number = 20) => {
    return apiRequest<PostSchema[]>(`/group/${id}/posts?page=${page}&limit=${limit}`, {
    });
};

export const getGroupSurveys = (id: number, page: number = 1, limit: number = 20) => {
    return apiRequest<SurveySchema[]>(`/group/${id}/surveys?page=${page}&limit=${limit}`, {
    });
};
