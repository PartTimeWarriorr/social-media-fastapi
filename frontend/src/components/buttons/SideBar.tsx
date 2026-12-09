import AppContext from "@/AppContext";
import { Avatar, Box, Button, HStack, Text, VStack } from "@chakra-ui/react";
import { useContext } from "react";
import { useNavigate } from "react-router";
import CreatePostButton from "./CreatePostButton";
import CreateSurveyButton from "./CreateSurveyButton";
import CreateGroupButton from "./CreateGroupButton";
import { getUserPictureUrl } from "@/api/user";
import SideBarNavButton from "./SideBarNavButton";
import { IoHomeSharp } from "react-icons/io5";
import { MdGroup } from "react-icons/md";
import RoutingButton from "./RoutingButton";

const SideBar = () => {
    const { user } = useContext(AppContext)!;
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
                        <RoutingButton to={"/login"} text={"Login"}/>
                        <Button>Register</Button>
                    </>
                )}
                {/* Routing Buttons */}
                <SideBarNavButton icon={<IoHomeSharp />} text={"Home"} to={"/"} />
                {user !== null && (
                    <SideBarNavButton icon={<MdGroup />} text={"My Groups"} to={"/my-groups"} />
                )}
                {user !== null && (
                    <>
                        <CreatePostButton />
                        <CreateSurveyButton />
                        <CreateGroupButton />
                    </>
                )}
                <Box>
                    Logout
                </Box>
            </VStack>
        </Box>
    );
};

export default SideBar;
