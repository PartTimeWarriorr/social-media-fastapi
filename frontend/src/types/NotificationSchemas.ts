type BaseNotification = {
    id: number;
    recipient_id: number;
    created_at: string;
    seen: boolean;
};

// export type NotificationType = "post_commented" |
//      "survey_commented"

export type NotificationSchema =
    | (BaseNotification & {
          sender_id: number;
          sender_name: string;
          entity_id: number;
          notification_type: "post_commented";
      })
    | (BaseNotification & {
          sender_id: number;
          sender_name: string;
          entity_id: number;
          notification_type: "survey_commented";
      });
