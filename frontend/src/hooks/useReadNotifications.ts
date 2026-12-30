import { readNotifications } from "@/api/notifications";
import { useCallback, useEffect, useRef } from "react";

const useReadNotifications = () => {
    const pendingIds = useRef(new Set<number>());
    const addNotification = useCallback((id: number) => {
        pendingIds.current.add(id);
    }, []);

    useEffect(() => {
        return () => {
            const flush = async () => {
                const ids = [...pendingIds.current];
                if (ids.length === 0) {
                    console.log("nothing to see here.");
                }
                try {
                    await readNotifications({ pending_ids: ids });
                } catch (err) {
                    console.error(err);
                }
            };
            flush();
        };
    }, []);
    return { addNotification };
};

export default useReadNotifications;
