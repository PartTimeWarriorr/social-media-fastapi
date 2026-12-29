import type { NotificationSchema } from "@/types/NotificationSchemas";
export function formatNotification(schema: NotificationSchema): string {
    switch (schema.notification_type) {
        case "post_commented": {
            return `${schema.sender_name} commented on your post.`;
        }
        case "survey_commented":
            return `${schema.sender_name} commented on your survey.`;
        default:
            return "Unknown notification";
    }
}
