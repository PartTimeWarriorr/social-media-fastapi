import type { NotificationSchema } from "@/types/NotificationSchemas";
import { apiRequest } from "./requests";

export const getNotifications = (page: number = 1, limit: number = 20) => {
    return apiRequest<NotificationSchema[]>(`/notification?page=${page}&limit=${limit}`, {
        requireAuth: true,
    });
};

export const hasUnseenNotifications = () => {
    return apiRequest<boolean>(`/notification/has-unread`, {
        requireAuth: true,
    });
};
