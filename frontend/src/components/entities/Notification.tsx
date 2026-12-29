import type { NotificationSchema } from "@/types/NotificationSchemas";
import { HStack, Text } from "@chakra-ui/react";
import { Link as ChakraLink } from "@chakra-ui/react";
import { Link as ReactLink } from "react-router";

interface NotificationProps {
    notification: NotificationSchema;
}
const Notification = ({ notification }: NotificationProps) => {
    const sender = (
        <ChakraLink color="green" asChild>
            <ReactLink to={`/user/${notification.sender_id}`}>{notification.sender_name}</ReactLink>
        </ChakraLink>
    );

    switch (notification.notification_type) {
        case "post_commented":
            return (
                <Text textAlign={"center"}>
                    {sender} commented on your{" "}
                    <ChakraLink color="green" asChild>
                        <ReactLink to={`/post/${notification.entity_id}`}>post</ReactLink>
                    </ChakraLink>
                    .
                </Text>
            );
        case "survey_commented":
            return (
                <Text textAlign={"center"}>
                    {sender}commented on your{" "}
                    <ChakraLink color="green" asChild>
                        <ReactLink to={`/survey/${notification.entity_id}`}>survey</ReactLink>.
                    </ChakraLink>
                    .
                </Text>
            );
    }
};
export default Notification;
