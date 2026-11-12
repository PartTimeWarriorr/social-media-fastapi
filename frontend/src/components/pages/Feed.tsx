import useFetch from "@/hooks/useFetch";
import Post from "../entities/Post";
import type PostSchema from "@/types/PostSchema";
import { Stack, Tabs } from "@chakra-ui/react";
import type { SurveySchema } from "@/types/SurveySchemas";
import Survey from "../entities/Survey";
import { useState } from "react";

type FeedProps =
    | {
          areUserPosts: false;
      }
    | {
          areUserPosts: true;
          userId: string;
      };
const Feed = (props: FeedProps) => {
    const [tab, setTab] = useState<string>("posts");
    return (
        <Tabs.Root
            value={tab}
            onValueChange={(e) => setTab(e.value)}
            lazyMount={true}
            justify={"center"}
        >
            <Tabs.List>
                <Tabs.Trigger value="posts">Posts</Tabs.Trigger>
                <Tabs.Trigger value="surveys">Surveys</Tabs.Trigger>
            </Tabs.List>
            <Tabs.Content value="posts">
                {tab === "posts" && <PostFeed {...props} />}
            </Tabs.Content>
            <Tabs.Content value="surveys">
                {tab === "surveys" && <SurveyFeed {...props} />}
            </Tabs.Content>
        </Tabs.Root>
    );
};

export default Feed;

const PostFeed = (props: FeedProps) => {
    const url = props.areUserPosts
        ? `http://localhost:8000/user/${props.userId}/posts`
        : `http://localhost:8000/post`;
    const { data: posts, error, loading } = useFetch<Array<PostSchema>>(url);

    if (loading) return <p>Loading feed...</p>;
    if (error) return <p>Error loading feed: {error.message}</p>;
    if (!posts) return <p>Feed not found.</p>;

    return (
        <>
            <Stack gap="1rem" mt="0.5rem" mb="0.5rem">
                {posts.length === 0 && <p>No posts yet.</p>}
                {posts.length >= 0 &&
                    posts.map((post) => <Post key={post.id} post={post} details={false} />)}
            </Stack>
        </>
    );
};

const SurveyFeed = (props: FeedProps) => {
    const url = props.areUserPosts
        ? `http://localhost:8000/user/${props.userId}/surveys`
        : `http://localhost:8000/survey`;
    const { data: surveys, error, loading } = useFetch<Array<SurveySchema>>(url);

    if (loading) return <p>Loading feed...</p>;
    if (error) return <p>Error loading feed: {error.message}</p>;
    if (!surveys) return <p>Feed not found.</p>;

    return (
        <>
            <Stack gap="1rem" mt="0.5rem" mb="0.5rem">
                {surveys.length === 0 && <p>No surveys yet.</p>}
                {surveys.length >= 0 &&
                    surveys.map((survey) => (
                        <Survey key={survey.id} survey={survey} details={false} />
                    ))}
            </Stack>
        </>
    );
};
