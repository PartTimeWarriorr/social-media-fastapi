import useFetch from "@/hooks/useFetch";
import Post from "../entities/Post";
import type PostSchema from "@/types/PostSchema";
import { Center, Box, Stack, Tabs, Text, Spinner } from "@chakra-ui/react";
import type { SurveySchema } from "@/types/SurveySchemas";
import Survey from "../entities/Survey";
import { useCallback, useEffect, useRef, useState } from "react";
import { getPublicSurveys } from "@/api/survey";
import { getPublicPosts } from "@/api/post";
import { getUserPosts, getUserSurveys } from "@/api/user";
import { getGroupPosts, getGroupSurveys } from "@/api/group";

type FeedType = "PUBLIC" | "PUBLIC_USER" | "GROUP";
type FeedData = {
    PUBLIC: object;
    PUBLIC_USER: {
        userId: string;
    };
    GROUP: {
        groupId: string;
    };
};

type FeedProps = {
    [T in FeedType]: {
        feedtype: T;
    } & FeedData[T];
}[FeedType];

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
            <Tabs.Content value="posts">{tab === "posts" && <PostFeed {...props} />}</Tabs.Content>
            <Tabs.Content value="surveys">
                {tab === "surveys" && <SurveyFeed {...props} />}
            </Tabs.Content>
        </Tabs.Root>
    );
};

export default Feed;

function getFeedRequest(
    props: FeedProps,
    entity: "survey",
    page?: number,
    limit?: number,
): Promise<SurveySchema[]>;
function getFeedRequest(
    props: FeedProps,
    entity: "post",
    page?: number,
    limit?: number,
): Promise<PostSchema[]>;
function getFeedRequest(
    props: FeedProps,
    entity: "post" | "survey",
    page: number = 1,
    limit: number = 20,
) {
    switch (entity) {
        case "post":
            switch (props.feedtype) {
                case "PUBLIC":
                    return getPublicPosts(page, limit);
                case "PUBLIC_USER":
                    return getUserPosts(Number(props.userId), page, limit);
                case "GROUP":
                    return getGroupPosts(Number(props.groupId), page, limit);
            }
            break;

        case "survey":
            switch (props.feedtype) {
                case "PUBLIC":
                    return getPublicSurveys(page, limit);
                case "PUBLIC_USER":
                    return getUserSurveys(Number(props.userId), page, limit);
                case "GROUP":
                    return getGroupSurveys(Number(props.groupId), page, limit);
            }
    }
}

const PostFeed = (props: FeedProps) => {
    const [page, setPage] = useState(2);
    const [end, setEnd] = useState(false);
    const initRequest = useCallback(() => getFeedRequest(props, "post", 1), [props]);
    const { data: posts, error, loading, setData: setPosts } = useFetch<PostSchema[]>(initRequest);

    const handleIntersect = async () => {
        try {
            const request = getFeedRequest(props, "post", page);
            const newPosts = await request;
            if (newPosts.length === 0) {
                setEnd(true);
                return;
            }
            setPosts((prev) => (!prev ? newPosts : [...prev, ...newPosts]));
            setPage((prev) => prev + 1);
        } catch (err) {
            console.error(err);
        }
    };

    if (loading) return <Center><Spinner /></Center>;
    if (error) return <Center>Error loading feed: {error.message}</Center>;
    if (!posts) return <Center>Feed not found.</Center>;

    return (
        <>
            <Stack gap="1rem" mt="0.5rem" mb="0.5rem">
                {posts.length === 0 && <p>No posts yet.</p>}
                {posts.length >= 0 &&
                    posts.map((post) => <Post key={post.id} post={post} details={false} />)}
            </Stack>
            <IntersectionField onIntersect={handleIntersect} endOfFeed={end} />
        </>
    );
};

const SurveyFeed = (props: FeedProps) => {
    const [page, setPage] = useState(2);
    const [end, setEnd] = useState(false);
    const initRequest = useCallback(() => getFeedRequest(props, "survey", 1), [props]);
    const {
        data: surveys,
        error,
        loading,
        setLoading,
        setData: setSurveys,
    } = useFetch<SurveySchema[]>(initRequest);

    const handleIntersect = async () => {
        try {
            const request = getFeedRequest(props, "survey", page);
            const newSurveys = await request;
            if (newSurveys.length === 0) {
                setEnd(true);
                return;
            }
            setSurveys((prev) => (!prev ? newSurveys : [...prev, ...newSurveys]));
            setPage((prev) => prev + 1);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <Center><Spinner /></Center>;
    if (error) return <Center>Error loading feed: {error.message}</Center>;
    if (!surveys) return <Center>Feed not found.</Center>;

    return (
        <>
            <Stack gap="1rem" mt="0.5rem" mb="0.5rem">
                {surveys.length === 0 && <p>No surveys yet.</p>}
                {surveys.length >= 0 &&
                    surveys.map((survey) => (
                        <Survey key={survey.id} survey={survey} details={false} />
                    ))}
            </Stack>
            <IntersectionField onIntersect={handleIntersect} endOfFeed={end} />
        </>
    );
};

interface IntersectionFieldProps {
    onIntersect: () => Promise<void>;
    endOfFeed: boolean;
}
const IntersectionField = ({ onIntersect, endOfFeed }: IntersectionFieldProps) => {
    const observableRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const element = observableRef.current;
        if (!element) return;
        const options = {
            root: null,
            rootMargin: "30px",
            threshold: 1.0,
        };
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) onIntersect();
            });
        }, options);
        observer.observe(element);

        return () => {
            observer.disconnect();
        };
    }, [onIntersect]);

    return <>{endOfFeed ? <Center>End of feed</Center> : <Box ref={observableRef}></Box>}</>;
};
