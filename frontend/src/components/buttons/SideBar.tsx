import AppContext from "@/AppContext";
import { Avatar, Box, Button, HStack, Text, VStack } from "@chakra-ui/react";
import { useContext, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import CreatePostButton from "./CreatePostButton";
import CreateSurveyButton from "./CreateSurveyButton";
import CreateGroupButton from "./CreateGroupButton";
import { getUserPictureUrl } from "@/api/user";
import RoutingLink from "./RoutingLink";
import { IoHomeSharp } from "react-icons/io5";
import { IoMdNotifications } from "react-icons/io";
import { MdGroup } from "react-icons/md";
import { hasUnseenNotifications } from "@/api/notifications";
import apiLogout from "@/auth/logout";

const SideBar = () => {
    const { user, logout, socket } = useContext(AppContext)!;
    const [hasNotif, setHasNotif] = useState(false);
    const location = useLocation();

    if (socket.current) {
        socket.current.addEventListener("message", () => {
            setHasNotif(true);
        });
    }

    useEffect(() => {
        const ws = socket.current;
        if (!ws) return;

        const handleMessage = () => setHasNotif(true);
        ws.addEventListener("message", handleMessage);
        return () => {
            ws.removeEventListener("message", handleMessage);
        };
    }, [socket]);

    useEffect(() => {
        const fetchRequest = async () => {
            const result = await hasUnseenNotifications();
            setHasNotif(result);
        };
        if (user) {
            fetchRequest();
        }
    }, [location, user]);

    const navigate = useNavigate();
    return (
        <Box left="0" top="0" position="fixed" h="100%" w="280px" zIndex={1000} bgColor={"white"}>
            <VStack align="stretch" gap="2rem" border="solid 1px black" h="100%" p="3rem">
                {user ? (
                    <HStack
                        _hover={{ bg: "gray.200" }}
                        transition={"all 0.2s ease"}
                        borderRadius={"2px"}
                        p="1rem"
                        gap="2rem"
                        onClick={() => navigate(`/user/${user.id}`)}
                    >
                        <Avatar.Root size="lg">
                            <Avatar.Image src={getUserPictureUrl(user.id)} alt={user.name} />
                            <Avatar.Fallback />
                        </Avatar.Root>
                        <Text fontWeight="semibold">{user.name}</Text>
                    </HStack>
                ) : (
                    <>
                        <RoutingLink to={"/login"} trigger={<Button w="100%">Login</Button>} />
                        <RoutingLink
                            to={"/register"}
                            trigger={<Button w="100%">Register</Button>}
                        />
                    </>
                )}
                <SideBarNavButton icon={<IoHomeSharp />} text={"Home"} to={"/"} />
                {user !== null && (
                    <>
                        <SideBarNavButton icon={<MdGroup />} text={"My Groups"} to={"/my-groups"} />
                        <SideBarNavButton
                            icon={
                                <Box position="relative" display="inline-flex">
                                    <IoMdNotifications />

                                    {hasNotif && (
                                        <Box
                                            position="absolute"
                                            top="-4px"
                                            right="-5px"
                                            w="11px"
                                            h="11px"
                                            bg="red.500"
                                            border="2px solid white"
                                            borderRadius="full"
                                        />
                                    )}
                                </Box>
                            }
                            text={"Notifications"}
                            to={"/notifications"}
                            color={hasNotif ? "green" : undefined}
                        />
                    </>
                )}
                {user !== null && (
                    <>
                        <CreatePostButton />
                        <CreateSurveyButton />
                        <CreateGroupButton />
                    </>
                )}
                {user !== null && (
                    <Button
                        mt="auto"
                        onClick={async () => {
                            logout();
                            await apiLogout();
                            navigate("/");
                        }}
                    >
                        Logout
                    </Button>
                )}
            </VStack>
        </Box>
    );
};

export default SideBar;

interface SideBarNavButtonProps {
    icon: React.ReactNode;
    text: string;
    to: string;
    color?: string;
}
const SideBarNavButton = ({ icon, text, to, color }: SideBarNavButtonProps) => {
    return (
        <RoutingLink
            trigger={
                <HStack
                    w={"100%"}
                    fontSize={"1.5rem"}
                    color={color}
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
