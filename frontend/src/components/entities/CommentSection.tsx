import useFetch from "@/hooks/useFetch";
import { Box, Text, HStack, Button } from "@chakra-ui/react";
import type { CommentSchema } from "@/types/CommentSchemas";
import Comment from "./Comment";
import { useState } from "react";
import CreateCommentForm from "../forms/CreateCommentForm";
import type EntityType from "@/types/EntityType";

interface CommentSectionProps {
    entityId: number;
    entityType: EntityType;
}

function getCommentSectionRequest(entityId: number, entity: EntityType) {
    
}

const CommentSection = ({ entityId, entityType }: CommentSectionProps) => {
    const [addingComment, setAddingComment] = useState(false);
    // const {
    //     data: comments,
    //     error,
    //     loading,
    //     setData: setComments,
    // } = useFetch<CommentSchema[]>(`http://localhost:8000/${entityType}/${entityId}/comments`);
    const {
        data: comments,
        error,
        loading,
        setData: setComments,
    } = useFetch<CommentSchema[]>(`http://localhost:8000/${entityType}/${entityId}/comments`);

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

    if (loading) return <p>Loading comments...</p>;
    if (error) return <p>Error loading comments: {error.message} </p>;
    if (!comments) return <p>Comments not found.</p>;

    return (
        <Box w="40%" m="auto">
            {/* <Text mt="1rem" mb="1rem" fontSize="xl" fontWeight="bold">Comments:</Text> */}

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
            {comments.length >= 0 ? (
                comments.map((comment) => (
                    <Comment
                        key={comment.id}
                        comment={comment}
                        onCommentUpdated={handleCommentUpdated}
                        onCommentDeleted={handleCommentDeleted}
                    />
                ))
            ) : (
                <p>No comments yet.</p>
            )}
        </Box>
    );
};

export default CommentSection;
