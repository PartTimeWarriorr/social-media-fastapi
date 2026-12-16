import { Button, VStack } from "@chakra-ui/react";
import { Input } from "@chakra-ui/react";
import { useContext, useState } from "react";
import login from "@/auth/login";
import { useNavigate } from "react-router";
import AppContext from "@/AppContext";
import appToaster from "../ui/appToaster";

const LoginForm = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error("No context found");
    }
    const { refreshUser } = context;

    const navigate = useNavigate();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const handleSubmit = async (e: React.SubmitEvent) => {
        e.preventDefault();

        try {
            await login(username, password);
            await refreshUser();

            navigate("/");
        } catch (error) {
            console.error(error);
            appToaster.error("Problem when logging in.");
        }
    };
    return (
        <form id="loginForm" onSubmit={handleSubmit}>
            <VStack
                gap="1rem"
                width="50%"
                m="auto"
                mt="10%"
                border="solid black 1px"
                borderRadius="5px"
                p="1rem"
            >
                <Input
                    name="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Post title"
                    required
                />
                <Input
                    name="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    type="password"
                    placeholder="Post title"
                    required
                />
                <Button
                    type="submit"
                    form="loginForm"
                    transition="all 0.2s ease"
                    _hover={{ bg: "gray.300" }}
                >
                    Login
                </Button>
            </VStack>
        </form>
    );
};

export default LoginForm;
