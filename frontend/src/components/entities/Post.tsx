import type PostSchema from "@/types/PostSchema";
import {
    Avatar,
    Card,
    HStack,
    Text,
    Image,
    Heading,
    Center,
    Button,
    Input,
} from "@chakra-ui/react";
import { useContext, useState } from "react";
import { useNavigate } from "react-router";
import AppContext from "@/AppContext";
import { deletePost, updatePost } from "@/api/post";
import { getPostPictureUrl } from "@/api/post";
import { getUserPictureUrl } from "@/api/user";

type PostProps = {
    post: PostSchema;
    details: boolean;
};

const Post = ({ post, details }: PostProps) => {
    const [content, setContent] = useState(post.content);
    const [editing, setEditing] = useState(false);

    const { user } = useContext(AppContext)!;

    const isCreator = user?.id === post.creator_id;
    const hasImage = Boolean(post.image_file);

    // const currDate = new Date().getTime();
    const createdDate = new Date(post.created_at);
    const editedDate = post.edited_at ? new Date(post.edited_at) : null;

    const navigate = useNavigate();

    const handleClickPost = () => {
        if (!details) navigate(`/post/${post.id}`);
    };
    const handleClickUser = () => {
        navigate(`/user/${post.creator.id}`);
    };

    const resetDraft = () => {
        setContent(post.content);
    };

    const handleEdit = () => {
        resetDraft();
        setEditing(true);
    };
    const handleCancel = () => {
        resetDraft();
        setEditing(false);
    };
    const handleUpdate = async () => {
        try {
            const data = await updatePost(post.id, { content });

            setContent(data.content);
            setEditing(false);
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async () => {
        try {
            await deletePost(post.id);
            navigate(-1);
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <>
            <Card.Root width="40%" m="auto">
                <HStack justify="space-between" align="center" m="1rem">
                    <HStack
                        onClick={handleClickUser}
                        _hover={{ bg: "gray.300" }}
                        transition="all 0.2s ease"
                        m="1rem"
                        gap="3"
                        w="50%"
                        cursor="pointer"
                    >
                        <Avatar.Root size="lg">
                            <Avatar.Image
                                src={getUserPictureUrl(Number(post.creator_id))}
                                alt={post.creator.name}
                            />
                            <Avatar.Fallback />
                        </Avatar.Root>
                        <Text fontWeight="semibold">{post.creator.name}</Text>
                    </HStack>
                    {!details && <Text>{createdDate.toLocaleString("en-GB")}</Text>}
                    {details && isCreator && (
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
                <Card.Body
                    onClick={handleClickPost}
                    _hover={{ bg: "gray.300" }}
                    transition="all 0.2s ease"
                    gap="0.5rem"
                    border="solid 1px black"
                    borderRadius="4px"
                    cursor="pointer"
                >
                    <Heading mt="-1rem">{post.title}</Heading>
                    {editing ? (
                        <Input
                            onChange={(e) => setContent(e.target.value)}
                            type="text"
                            name="content"
                            value={content}
                            placeholder={content}
                        />
                    ) : (
                        <Text>{content}</Text>
                    )}
                    {hasImage && (
                        <Center>
                            <Image
                                loading="lazy"
                                width="25rem"
                                aspectRatio={4 / 3}
                                src={getPostPictureUrl(Number(post.id))}
                            />
                        </Center>
                    )}
                    {details && (
                        <HStack>
                            <Text>{createdDate.toLocaleString("en-GB")}</Text>
                            {editedDate && (
                                <Text fontStyle={"italic"}>
                                    Edited at: {editedDate.toLocaleString("en-GB")}
                                </Text>
                            )}
                        </HStack>
                    )}
                </Card.Body>
            </Card.Root>
        </>
    );
};

export default Post;
