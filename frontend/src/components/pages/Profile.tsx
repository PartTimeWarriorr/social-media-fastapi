import { useParams } from "react-router";
import useFetch from "@/hooks/useFetch";
import { Avatar, Card, Text, Box, Collapsible } from "@chakra-ui/react";
import type { UserSchema, UserStatsSchema } from "@/types/UserSchemas";
import type ProfileParams from "@/types/ProfileParams";
import Feed from "./Feed";
import { useCallback, useContext, useEffect, useState } from "react";
import AppContext from "@/AppContext";
import UpdateUserButton from "../buttons/UpdateUserButton";
import { getUserById, getUserPictureUrl, getUserStats } from "@/api/user";
import { LuChevronRight } from "react-icons/lu";

const Profile = () => {
    const params = useParams<ProfileParams>();
    const { user } = useContext(AppContext)!;
    const isOwner = Number(user?.id) === Number(params.id);
    const initRequest = useCallback(() => getUserById(Number(params.id)), [params]);
    const { data: userData, error, loading } = useFetch<UserSchema>(initRequest);

    const [stats, setStats] = useState<UserStatsSchema | null>(null);
    const formatStats = useCallback((stats: UserStatsSchema) => {
        return `Published posts: ${stats.posts_created}
        Published surveys: ${stats.surveys_created}
        Published comments: ${stats.comments_created}
        Surveys responded: ${stats.survey_responses}`;
    }, []);

    useEffect(() => {
        const fetchFunction = async () => {
            try {
                const data = await getUserStats(Number(params.id));
                setStats(data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchFunction();
    }, [params.id]);

    if (loading) return <p>Loading user profile...</p>;
    if (error) return <p>Error loading user.</p>;

    if (!userData) {
        return <p>User not found.</p>;
    }

    return (
        <>
            <Card.Root bg="green/40" width="50%" m="auto">
                <Box width="100%" height="4rem" bg="white" />
                <Card.Header>
                    <Avatar.Root
                        size="2xl"
                        mt="-3.5rem"
                        borderStyle="solid"
                        borderColor="white"
                        borderWidth="3px"
                    >
                        <Avatar.Image
                            src={getUserPictureUrl(Number(params.id))}
                            alt={userData.name}
                        />
                        <Avatar.Fallback />
                    </Avatar.Root>
                    <Text fontSize="2xl">{userData.name}</Text>
                    {isOwner && (
                        <Box position="absolute" top="1rem" right="1rem">
                            <UpdateUserButton userId={Number(user?.id)} />
                        </Box>
                    )}
                </Card.Header>
                <Card.Body>
                    <Text fontSize="l">{userData.biography}</Text>
                    <Collapsible.Root>
                        <Collapsible.Trigger
                            paddingY="3"
                            display="flex"
                            gap="2"
                            alignItems="center"
                            _hover={{ cursor: "pointer" }}
                        >
                            <Collapsible.Indicator
                                transition="transform 0.2s"
                                _open={{ transform: "rotate(90deg)" }}
                            >
                                <LuChevronRight />
                            </Collapsible.Indicator>
                            <Text fontVariant={""}>Show user stats</Text>
                        </Collapsible.Trigger>
                        <Collapsible.Content>
                            {stats && <Text whiteSpace={"pre-line"}>{formatStats(stats)}</Text>}
                        </Collapsible.Content>
                    </Collapsible.Root>
                </Card.Body>
            </Card.Root>
            <Feed {...{ feedtype: "PUBLIC_USER", userId: params.id! }}></Feed>
        </>
    );
};

export default Profile;
