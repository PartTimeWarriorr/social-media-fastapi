import useFetch from "@/hooks/useFetch";
import Post from "../entities/Post";
import type PostSchema from "@/types/PostSchema";
import { Stack } from "@chakra-ui/react";

const Feed = () => {
    const {
        data: posts,
        error,
        loading,
    } = useFetch<Array<PostSchema>>(`http://localhost:8000/post`);

    if (loading) return <p>Loading feed...</p>;
    if (error) return <p>Error loading feed: {error.message}</p>;
    if (!posts) return <p>Feed not found.</p>;

    return (
        <>
            <Stack gap="1rem" mt="0.5rem" mb="0.5rem">
                {posts.length === 0 && <p>No posts yet.</p>}
                {posts.length >= 0 && posts.map((post) => <Post key={post.id} post={post} details={false}/>)}
            </Stack>
        </>
    );
};

export default Feed;
