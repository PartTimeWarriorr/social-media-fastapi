import AppContext from "@/AppContext";
import { Avatar, Box, Button, HStack, Text, VStack } from "@chakra-ui/react";
import { useContext } from "react";
import { useNavigate } from "react-router";
import CreatePostButton from "./CreatePostButton";
import CreateSurveyButton from "./CreateSurveyButton";

const SideBar = () => {
    const { user } = useContext(AppContext)!;
    const navigate = useNavigate();
    return (
        <Box left="0" top="0" position="fixed" h="100%" w="10%" zIndex={1000} bgColor={"white"}>
            <VStack gap="2rem" border="solid 1px black" h="100%" p="3rem">
                {user ? (
                    <HStack p="1rem" gap="2rem">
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
                    </>
                )}
                <CreatePostButton />
                <CreateSurveyButton />
            </VStack>
        </Box>
    );
};

export default SideBar;
