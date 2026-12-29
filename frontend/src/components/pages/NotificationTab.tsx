import { getNotifications } from "@/api/notifications";
import { type NotificationSchema } from "@/types/NotificationSchemas";
import { useCallback, useState } from "react";
import InfiniteScroll from "../entities/InfiniteScroll";
import Notification from "../entities/Notification";
import { Heading } from "@chakra-ui/react";

const NotificationTab = () => {
    const [notifications, setNotifications] = useState<NotificationSchema[]>([]);
    const request = useCallback((page: number) => getNotifications(page), []);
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
