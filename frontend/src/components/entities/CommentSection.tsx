import { Box, Text, HStack, Button } from "@chakra-ui/react";
import type { CommentSchema } from "@/types/CommentSchemas";
import Comment from "./Comment";
import { useCallback, useState } from "react";
import CreateCommentForm from "../forms/CreateCommentForm";
import type EntityType from "@/types/EntityType";
import InfiniteScroll from "./InfiniteScroll";
import { getComments } from "@/api/comment";

interface CommentSectionProps {
    entityId: number;
    entityType: EntityType;
}

const CommentSection = ({ entityId, entityType }: CommentSectionProps) => {
    const [addingComment, setAddingComment] = useState(false);
    const request = useCallback(
        (page: number) => getComments(entityId, entityType, page),
        [entityId, entityType],
    );
    const [comments, setComments] = useState<CommentSchema[]>([]);

    const handleCommentCreated = (newComment: CommentSchema) => {
        setComments((prev) => [...(prev ?? []), newComment]);
        setAddingComment(false);
    };

    const handleCommentUpdated = (updatedComment: CommentSchema) => {
        setComments((prev) =>
            (prev ?? []).map((c) => (c.id === updatedComment.id ? updatedComment : c)),
        );
    };

    const handleCommentDeleted = (commentId: number) => {
        setComments((prev) => (prev ?? []).filter((c) => c.id !== commentId));
    };

    return (
        <Box w="40%" m="auto">
            <HStack justify="space-between" mt="1rem" mb="1rem">
                <Text fontSize="xl" fontWeight="bold">
                    Comments:
                </Text>

                <Button onClick={() => setAddingComment(!addingComment)}>
                    {addingComment ? "Cancel" : "Add Comment"}
                </Button>
            </HStack>
            {addingComment && (
                <CreateCommentForm
                    entityType={entityType}
                    entityId={entityId}
                    onCommentCreated={handleCommentCreated}
                />
            )}
            <InfiniteScroll
                fetchRequest={request}
                EntityComponent={Comment}
                getEntityProps={(comment) => ({
                    comment,
                    onCommentUpdated: handleCommentUpdated,
                    onCommentDeleted: handleCommentDeleted,
                })}
                entities={comments}
                setEntities={setComments}
                emptyMessage="No comments yet."
                endOfResultsMessage="No more comments."
            />
        </Box>
    );
};

export default CommentSection;
