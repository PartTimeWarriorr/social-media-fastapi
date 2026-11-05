import { useParams } from "react-router";
import Post from "../entities/Post";
import type PostParams from "@/types/PostParams";
import useFetch from "@/hooks/useFetch";
import type PostSchema from "@/types/PostSchema";

const PostDetails = () => {
    const params = useParams<PostParams>();

    const {
        data: post,
        error,
        loading,
    } = useFetch<PostSchema>(`http://localhost:8000/post/${params.id}`);

    if (loading) return <p>Loading post...</p>;
    if (error) return <p>Error loading post: {error.message}</p>;
    if (!post) return <p>Post not found.</p>;

    // I otdolu shte ima komentari obviously
    // return
    return (
        <>
            <Post post={post} />
        </>
    );
};

export default PostDetails;
