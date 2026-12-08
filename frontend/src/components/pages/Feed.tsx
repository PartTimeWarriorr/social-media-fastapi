import useFetch from "@/hooks/useFetch";
import Post from "../entities/Post";
import type PostSchema from "@/types/PostSchema";
import { Center, Box, Stack, Tabs, Text, Spinner, SelectTrigger } from "@chakra-ui/react";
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
    const request = useCallback((page: number) => getFeedRequest(props, "post", page), [props]);
    return (
        <InfiniteScroll
            fetchRequest={request}
            EntityComponent={Post}
            getEntityProps={(post) => ({ post, details: false })}
            emptyMessage="No posts yet."
            endOfResultsMessage="End of feed."
        />
    );
};

const SurveyFeed = (props: FeedProps) => {
    const request = useCallback((page: number) => getFeedRequest(props, "survey", page), [props]);
    return (
        <InfiniteScroll
            fetchRequest={request}
            EntityComponent={Survey}
            getEntityProps={(survey) => ({ survey, details: false })}
            emptyMessage="No surveys yet."
            endOfResultsMessage="End of feed."
        />
    );
};

interface InfiniteScrollProps<T, P> {
    fetchRequest: (page: number) => Promise<T[]>;
    EntityComponent: React.ComponentType<P>;
    getEntityProps: (entity: T) => P;
    emptyMessage: string;
    endOfResultsMessage: string;
}

const InfiniteScroll = <T extends { id: number }, P>({
    fetchRequest,
    EntityComponent,
    getEntityProps,
    emptyMessage,
    endOfResultsMessage,
}: InfiniteScrollProps<T, P>) => {
    const [entities, setEntities] = useState<T[]>([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);
    const [end, setEnd] = useState(false);

    const observableRef = useRef<HTMLDivElement>(null);

    const handleIntersect = useCallback(async () => {
        try {
            setLoading(true);
            const data = await fetchRequest(page);
            if (data.length === 0) {
                setEnd(true);
                return;
            }
            setEntities((prev) => [...prev, ...data]);
            setPage((page) => page + 1);
        } catch (err) {
            if (err instanceof Error) {
                console.error(err);
                setError(err);
            }
        } finally {
            setLoading(false);
        }
    }, [page, fetchRequest]);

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
                if (entry.isIntersecting) handleIntersect();
            });
        }, options);
        observer.observe(element);

        return () => {
            observer.disconnect();
        };
    }, [handleIntersect]);

    return (
        <>
            <Stack gap="1rem" mt="0.5rem" mb="0.5rem">
                {entities.length === 0 && !loading && <Center>{emptyMessage}</Center>}
                {entities.length >= 0 &&
                    entities.map((entity) => (
                        <EntityComponent key={entity.id} {...getEntityProps(entity)} />
                    ))}
            </Stack>
            {loading && (
                <Center>
                    <Spinner />
                </Center>
            )}
            {error && <Center>Error...</Center>}
            <>{end ? <Center>{endOfResultsMessage}</Center> : <Box ref={observableRef}></Box>}</>
        </>
    );
};
