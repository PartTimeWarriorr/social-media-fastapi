import { deleteComment, updateComment } from "@/api/comment";
import { getUserPictureUrl } from "@/api/user";
import AppContext from "@/AppContext";
import type { CommentSchema } from "@/types/CommentSchemas";
import { Avatar, Card, HStack, Text, Button, Input } from "@chakra-ui/react";
import { useContext, useState } from "react";

interface CommentProps {
    comment: CommentSchema;
    onCommentUpdated: (updatedComment: CommentSchema) => void;
    onCommentDeleted: (commentId: number) => void;
}

const Comment = ({ comment, onCommentUpdated, onCommentDeleted }: CommentProps) => {
    const [content, setContent] = useState(comment.content);
    const [editing, setEditing] = useState(false);
    const { user } = useContext(AppContext)!;
    const isCreator = user?.id === comment.creator_id;
    const createdDate = new Date(comment.created_at);
    const editedDate = comment.edited_at ? new Date(comment.edited_at) : null;

    const handleEdit = () => {
        setContent(comment.content);
        setEditing(true);
    };
    const handleCancel = () => {
        setContent(comment.content);
        setEditing(false);
    };
    const handleDelete = async () => {
        try {
            await deleteComment(comment.id);
            onCommentDeleted(comment.id);
        } catch (err) {
            console.error(err);
        }
    };

    const handleUpdate = async () => {
        try {
            const data = await updateComment(comment.id, { content });
            setContent(data.content);
            setEditing(false);
            onCommentUpdated(data);
        } catch (err) {
            console.error(err);
        }
    };
    return (
        <Card.Root w="100%">
            <Card.Body gap="2">
                <HStack justify="space-between" align="center">
                    <HStack
                        // onClick={handleClickUser}
                        _hover={{ bg: "gray.300" }}
                        transition="all 0.2s ease"
                        gap="3"
                        w="50%"
                        cursor="pointer"
                    >
                        <Avatar.Root size="md">
                            <Avatar.Image
                                src={getUserPictureUrl(Number(comment.creator_id))}
                                alt={comment.creator.name}
                            />
                            <Avatar.Fallback />
                        </Avatar.Root>
                        <Text fontWeight="semibold">{comment.creator.name}</Text>

                        <Text>{createdDate.toLocaleString("en-GB")}</Text>
                        {editedDate && (
                            <Text fontStyle={"italic"}>
                                Edited at: {editedDate.toLocaleString("en-GB")}
                            </Text>
                        )}
                    </HStack>
                    {isCreator && (
                        <HStack m="auto" gap="3">
                            <Button onClick={handleDelete}>Delete</Button>
                            {!editing && <Button onClick={handleEdit}>Edit</Button>}
                            {editing && (
                                <>
                                    <Button onClick={handleUpdate}>Update</Button>
                                    <Button onClick={handleCancel}>Cancel</Button>
                                </>
                            )}
                        </HStack>
                    )}
                </HStack>
                {editing ? (
                    <Input
                        onChange={(e) => setContent(e.target.value)}
                        type="text"
                        name="content"
                        value={content}
                        placeholder={content}
                    />
                ) : (
                    <Card.Description>{content}</Card.Description>
                )}
            </Card.Body>
        </Card.Root>
    );
};

export default Comment;
