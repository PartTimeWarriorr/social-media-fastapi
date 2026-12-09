import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
    Badge,
    Box,
    Button,
    Card,
    Grid,
    Heading,
    HStack,
    Text,
    VStack,
} from "@chakra-ui/react";

import { getMemberships } from "@/api/group";

type Role = "member" | "moderator" | "owner";

type GroupMemberSchema = {
    joined_at: string;
    user_id: number;
    group_id: number;
    group_name: string;
    role: Role;
};

const MyGroups = () => {
    const [groups, setGroups] = useState<GroupMemberSchema[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const navigate = useNavigate();

    useEffect(() => {
        getMemberships()
            .then((data) => setGroups(data))
            .catch((err) => {
                console.error(err);
                setError("Failed to load groups.");
            })
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <p>Loading groups...</p>;
    if (error) return <p>{error}</p>;

    return (
        <Box w="100%" m="auto">
            <VStack gap="4">
                <Heading>My Groups</Heading>

                {groups.length === 0 ? (
                    <Text>You haven't joined any groups yet.</Text>
                ) : (
                    <Grid
                        templateColumns={{
                            base: "1fr",
                            sm: "repeat(2, 1fr)",
                            lg: "repeat(3, 1fr)",
                        }}
                        gap="4"
                        width="100%"
                    >
                        {groups.map((group) => (
                            <Card.Root key={group.group_id}>
                                <Card.Body gap="3">
                                    <HStack justify="space-between">
                                        <Heading size="md">
                                            {group.group_name}
                                        </Heading>

                                        <Badge>{group.role}</Badge>
                                    </HStack>

                                    <Text>
                                        Joined: {new Date(group.joined_at).toLocaleDateString("en-GB")}
                                    </Text>

                                    <Button
                                        onClick={() =>
                                            navigate(`/group/${group.group_id}`)
                                        }
                                    >
                                        View Group
                                    </Button>
                                </Card.Body>
                            </Card.Root>
                        ))}
                    </Grid>
                )}
            </VStack>
        </Box>
    );
};

export default MyGroups;
