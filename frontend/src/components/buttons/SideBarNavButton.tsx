import { Text, Box, HStack } from "@chakra-ui/react";
import RoutingLink from "./RoutingLink";

interface SideBarNavButtonProps {
    icon: React.ReactNode;
    text: string;
    to: string;
}
const SideBarNavButton = ({ icon, text, to }: SideBarNavButtonProps) => {
    return (
        <RoutingLink
            trigger={
                <HStack
                    w={"100%"}
                    fontSize={"1.5rem"}
                    _hover={{ color: "green.focusRing" }}
                    transition={"all ease-in-out 0.2s"}
                >
                    <Box minW={"3rem"}>{icon}</Box>
                    <Text>{text}</Text>
                </HStack>
            }
            to={to}
        />
    );
};

export default SideBarNavButton;
