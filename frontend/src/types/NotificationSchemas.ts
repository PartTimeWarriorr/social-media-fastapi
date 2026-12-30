type BaseNotification = {
    id: number;
    recipient_id: number;
    created_at: string;
    seen_at?: string;
};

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
      })
    | (BaseNotification & {
          sender_id: number;
          sender_name: string;
          entity_id: number;
          group_name: string;
          notification_type: "added_to_group";
      });

// TODO: Replace seen column of notifs with seen_at because seen is redundant if i have both and I need seen_at for the deletion backgroun task
// TODO: E-mail validation
// TODO: Registration page
