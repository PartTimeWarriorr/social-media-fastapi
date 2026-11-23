import { updateUser } from "@/api/user";
import AppContext from "@/AppContext";
import { Input, Textarea, useConst, VStack } from "@chakra-ui/react";
import { useContext, useState } from "react";
import { useNavigate } from "react-router";

interface UpdateUserFormProps {
    formId: string;
    userId: number;
}
const UpdateUserForm = ({ formId, userId }: UpdateUserFormProps) => {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [biography, setBiography] = useState("");
    const navigate = useNavigate();

    const context = useContext(AppContext);
    if (!context) {
        throw new Error("No context found");
    }
    const { refreshUser } = context;

    const handleSubmit = async (e: React.SubmitEvent) => {
        e.preventDefault();

        const payload: {
            name?: string;
            email?: string;
            biography?: string;
        } = {};

        if (username.trim()) payload.name = username;
        if (email.trim()) payload.email = email;
        if (biography.trim()) payload.biography = biography;

        try {
            await updateUser(userId, payload);
            await refreshUser();
            navigate(0);
        } catch (err) {
            console.error(err);
        }
    };
    return (
        <form id={formId} onSubmit={handleSubmit}>
            <VStack>
                <Input
                    name="username"
                    type="text"
                    placeholder="New name..."
                    onChange={(e) => setUsername(e.target.value)}
                />
                <Input
                    name="email"
                    type="email"
                    placeholder="New email..."
                    onChange={(e) => setEmail(e.target.value)}
                />
                <Textarea
                    name="biography"
                    placeholder="Something new..."
                    onChange={(e) => setBiography(e.target.value)}
                />
            </VStack>
        </form>
    );
};

export default UpdateUserForm;
