import useFetch from "@/hooks/useFetch";
import type PostSchema from "@/types/PostSchema";
import type PostParams from "@/types/PostParams";
import { useParams } from "react-router";
import { Avatar, Card, HStack, Text, Image, Heading } from "@chakra-ui/react";

const Post = () => {
    const params = useParams<PostParams>();
    const {
        data: postData,
        error,
        loading,
    } = useFetch<PostSchema>(`http://127.0.0.1:8000/post/${params.id}`);

    if (loading) return <p>Loading post...</p>;
    if (error) return <p>Error loading post.</p>;

    if (!postData) {
        return <p>Post not found.</p>;
    }
    const hasImage = true;
    return (
        <>
            <Card.Root width="50%" m="auto">
                <HStack m="1rem" gap="3">
                    <Avatar.Root size="lg">
                        <Avatar.Image
                            src={`http://127.0.0.1:8000/user/${postData.creator_id}/picture`}
                            alt={postData.creator.name}
                        />
                        <Avatar.Fallback />
                    </Avatar.Root>
                    <Text fontWeight="semibold">{postData.creator.name}</Text>
                </HStack>
                <Card.Body border="solid 1px black" borderRadius="4px">
                    <Heading mt="-1rem">{postData.title}</Heading>
                    <Text>{postData.content}</Text>
                    {hasImage && <Image width="25rem" aspectRatio={4/3} src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQIAhLtIBl0Ii7Oq2SeiETjxbXKeYR1uYzX4ypzDT0JseTCLnDhU1jaaQKE&s=10"/>}
                </Card.Body>
            </Card.Root>
        </>
    );
};

export default Post;
