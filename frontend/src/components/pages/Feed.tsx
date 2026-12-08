import Post from "../entities/Post";
import type PostSchema from "@/types/PostSchema";
import { Tabs } from "@chakra-ui/react";
import type { SurveySchema } from "@/types/SurveySchemas";
import Survey from "../entities/Survey";
import { useCallback, useState } from "react";
import { getPublicSurveys } from "@/api/survey";
import { getPublicPosts } from "@/api/post";
import { getUserPosts, getUserSurveys } from "@/api/user";
import { getGroupPosts, getGroupSurveys } from "@/api/group";
import InfiniteScroll from "../entities/InfiniteScroll";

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
    const [posts, setPosts] = useState<PostSchema[]>([]);
    const request = useCallback((page: number) => getFeedRequest(props, "post", page), [props]);
    return (
        <InfiniteScroll
            fetchRequest={request}
            EntityComponent={Post}
            getEntityProps={(post) => ({ post, details: false })}
            entities={posts}
            setEntities={setPosts}
            emptyMessage="No posts yet."
            endOfResultsMessage="End of feed."
        />
    );
};

const SurveyFeed = (props: FeedProps) => {
    const [surveys, setSurveys] = useState<SurveySchema[]>([]);
    const request = useCallback((page: number) => getFeedRequest(props, "survey", page), [props]);
    return (
        <InfiniteScroll
            fetchRequest={request}
            EntityComponent={Survey}
            getEntityProps={(survey) => ({ survey, details: false })}
            entities={surveys}
            setEntities={setSurveys}
            emptyMessage="No surveys yet."
            endOfResultsMessage="End of feed."
        />
    );
};
