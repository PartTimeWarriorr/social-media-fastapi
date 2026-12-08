import AppContext from "@/AppContext";
import { Avatar, Box, Button, HStack, Text, VStack } from "@chakra-ui/react";
import { useContext } from "react";
import { Link, useNavigate } from "react-router";
import CreatePostButton from "./CreatePostButton";
import CreateSurveyButton from "./CreateSurveyButton";
import CreateGroupButton from "./CreateGroupButton";

const SideBar = () => {
    const { user } = useContext(AppContext)!;
    const navigate = useNavigate();
    return (
        <Box left="0" top="0" position="fixed" h="100%" w="10%" zIndex={1000} bgColor={"white"}>
            <VStack gap="2rem" border="solid 1px black" h="100%" p="3rem">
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
                            <Avatar.Image
                                src={`http://127.0.0.1:8000/user/${user.id}/picture`}
                                alt={user.name}
                            />
                            <Avatar.Fallback />
                        </Avatar.Root>
                        <Text fontWeight="semibold">{user.name}</Text>
                    </HStack>
                ) : (
                    <>
                        <Button onClick={() => navigate("/login")}>Login</Button>
                        <Button>Register</Button>
                    </>
                )}
                <Button onClick={() => navigate("/")}>Home</Button>
                {user !== null && (
                    <>
                        <CreatePostButton />
                        <CreateSurveyButton />
                        <CreateGroupButton />
                        <Button onClick={() => navigate("/my-groups")}>My Groups</Button>
                    </>
                )}
            </VStack>
        </Box>
    );
};

export default SideBar;
