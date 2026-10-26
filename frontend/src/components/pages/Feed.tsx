import useFetch from "@/hooks/useFetch";
import Post from "../entities/Post";
import type PostSchema from "@/types/PostSchema";

const Feed = () => {
    const {
        data: posts,
        error,
        loading
    } = useFetch<Array<PostSchema>>(`http://localhost:8000/posts`);

    if (loading) return <p>Loading post...</p>;
    if (error) return <p>Error loading post.</p>;

    if (!posts) {
        return <p>Post not found.</p>;
    }

    return (
        <>
            {(posts.length === 0) && <p>No posts yet.</p>}
            {(posts.length >= 0) && posts.map(post => {
                return <Post></Post> 
            })}
        </>
    )
};

export default Feed;