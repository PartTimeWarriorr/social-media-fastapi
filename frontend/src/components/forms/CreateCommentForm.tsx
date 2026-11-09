import { Button, Textarea } from "@chakra-ui/react";
import { useState } from "react";
import type EntityType from "@/types/EntityType";
import type { CommentSchema } from "@/types/CommentSchemas";
import { useNavigate } from "react-router";

interface CreateCommentFormProps {
    entityType: EntityType;
    entityId: string;
    onCommentCreated: (newComment: CommentSchema) => void;
}

const CreateCommentForm = ({ entityType, entityId, onCommentCreated}: CreateCommentFormProps) => {
    const [content, setContent] = useState("");
    const handleSubmit = async (e: React.SubmitEvent) => {
        e.preventDefault();
        try {
            const accessToken = localStorage.getItem("access_token");
            if (!accessToken) {
                throw new Error("You need to log in first.");
            }

            const res = await fetch(`http://localhost:8000/${entityType}/${entityId}/comments`, {
                method: "POST",
                body: JSON.stringify({ content }),
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    "Content-Type": "application/json",
                },
            });

            if (!res.ok) {
                throw new Error("Error when trying to comment");
            }

            const data: CommentSchema = await res.json();
            onCommentCreated(data);
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <form id="commentForm" onSubmit={handleSubmit}>
            <Textarea
                onChange={(e) => setContent(e.target.value)}
                name="content"
                autoresize
                placeholder="Leave a comment..."
                variant="subtle"
                w="50%"
                m="auto"
            />
            <Button
                type="submit"
                form="commentForm"
                transition="all 0.2s ease"
                _hover={{ bg: "gray.300" }}
            >
                Publish
            </Button>
        </form>
    );
};

export default CreateCommentForm;
