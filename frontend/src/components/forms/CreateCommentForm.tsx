import { Button, Textarea } from "@chakra-ui/react";
import { useState } from "react";
import type EntityType from "@/types/EntityType";
import type { CommentSchema } from "@/types/CommentSchemas";
import { createComment } from "@/api/comment";
import appToaster from "../ui/appToaster";

interface CreateCommentFormProps {
    entityType: EntityType;
    entityId: number;
    onCommentCreated: (newComment: CommentSchema) => void;
}

const CreateCommentForm = ({ entityType, entityId, onCommentCreated }: CreateCommentFormProps) => {
    const [content, setContent] = useState("");
    const handleSubmit = async (e: React.SubmitEvent) => {
        e.preventDefault();
        try {
            const data: CommentSchema = await createComment(Number(entityId), entityType, {
                content,
            });
            onCommentCreated(data);
        } catch (err) {
            console.error(err);
            appToaster.error("Problem when creating comment.");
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
