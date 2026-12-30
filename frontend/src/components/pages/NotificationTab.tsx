import { getNotifications } from "@/api/notifications";
import { type NotificationSchema } from "@/types/NotificationSchemas";
import { useCallback, useEffect, useState } from "react";
import InfiniteScroll from "../entities/InfiniteScroll";
import Notification from "../entities/Notification";
import { Heading } from "@chakra-ui/react";
import useReadNotifications from "@/hooks/useReadNotifications";

const NotificationTab = () => {
    const [notifications, setNotifications] = useState<NotificationSchema[]>([]);
    const request = useCallback((page: number) => getNotifications(page), []);
    const { addNotification } = useReadNotifications();

    useEffect(() => {
        const options = {
            threshold: 0.5,
        };
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute("data-notification-id");
                    if (id) {
                        console.log(`Notification with ${id} seen`);
                        addNotification(Number(id));
                    }
                    observer.unobserve(entry.target);
                }
            });
        }, options);

        const elements = document.querySelectorAll("[data-notification-id]");
        const unreadIds = new Set(notifications.filter((n) => !n.seen_at).map((n) => String(n.id)));

        elements.forEach((elem) => {
            const id = elem.getAttribute("data-notification-id");
            if (id && unreadIds.has(id)) {
                observer.observe(elem);
            }
        });
    });

    return (
        <>
            <Heading textAlign={"center"}>My notifications</Heading>
            <InfiniteScroll
                fetchRequest={request}
                EntityComponent={Notification}
                getEntityProps={(notification) => ({ notification })}
                entities={notifications}
                setEntities={setNotifications}
                emptyMessage="No new notifications."
                endOfResultsMessage="-"
            />
        </>
    );
};
export default NotificationTab;
