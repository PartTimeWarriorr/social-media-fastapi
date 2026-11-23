import { API_URL, apiRequest } from "./requests";
import type { GroupSchema } from "@/types/GroupSchemas";
import type { GroupMemberSchema, GroupMembershipSchema } from "@/types/GroupMemberSchemas";
export const getGroupPictureUrl = (id: number) => {
    return `${API_URL}/group/${id}/picture`;
}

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

export const getGroupMembers = (id: number) => {
    return apiRequest<GroupMemberSchema[]>(`/group/${id}/members`, {
        requireAuth: true,
    })
}