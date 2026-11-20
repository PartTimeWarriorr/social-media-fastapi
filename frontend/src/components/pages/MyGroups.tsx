// import { useEffect, useState } from "react";
// import { Link as RouterLink, useNavigate } from "react-router";
// import {
//     Badge,
//     Box,
//     Button,
//     Center,
//     Container,
//     Grid,
//     Heading,
//     HStack,
//     Skeleton,
//     Stack,
//     Text,
//     VStack,
// } from "@chakra-ui/react";

// import { getMemberships } from "@/api/group";

// type Role = "member" | "moderator" | "owner";

// type GroupMemberSchema = {
//     joined_at: string;
//     user_id: number;
//     group_id: number;
//     group_name: string;
//     role: Role;
// };

// const roleColors: Record<Role, string> = {
//     owner: "purple",
//     moderator: "blue",
//     member: "gray",
// };

// const MyGroups = () => {
//     const [groups, setGroups] = useState<GroupMemberSchema[]>([]);
//     const [loading, setLoading] = useState(true);
//     const [error, setError] = useState<string | null>(null);

//     const navigate = useNavigate();

//     useEffect(() => {
//         let active = true;

//         getMemberships()
//             .then((data) => {
//                 if (active) {
//                     setGroups(data);
//                 }
//             })
//             .catch((err) => {
//                 console.error(err);

//                 if (active) {
//                     setError("Failed to load your groups. Please try again.");
//                 }
//             })
//             .finally(() => {
//                 if (active) {
//                     setLoading(false);
//                 }
//             });

//         return () => {
//             active = false;
//         };
//     }, []);

//     if (loading) {
//         return (
//             <Container maxW="6xl" py={10}>
//                 <Stack gap={6}>
//                     <Skeleton height="40px" width="200px" />
//                     <Skeleton height="20px" width="300px" />

//                     <Grid
//                         templateColumns={{
//                             base: "1fr",
//                             sm: "repeat(2, 1fr)",
//                             lg: "repeat(3, 1fr)",
//                         }}
//                         gap={5}
//                     >
//                         {Array.from({ length: 3 }).map((_, index) => (
//                             <Skeleton key={index} height="180px" borderRadius="xl" />
//                         ))}
//                     </Grid>
//                 </Stack>
//             </Container>
//         );
//     }

//     if (error) {
//         return (
//             <Center minH="60vh">
//                 <VStack gap={4}>
//                     <Text color="red.500" fontWeight="medium">
//                         {error}
//                     </Text>
//                     <Button onClick={() => window.location.reload()}>Try again</Button>
//                 </VStack>
//             </Center>
//         );
//     }

//     return (
//         <Container maxW="6xl" py={10}>
//             <Stack gap={8}>
//                 <Box>
//                     <Heading size="xl">My Groups</Heading>
//                     <Text color="gray.500" mt={2}>
//                         Manage and explore the groups you're part of.
//                     </Text>
//                 </Box>

//                 {groups.length === 0 ? (
//                     <Center py={16} borderWidth="1px" borderRadius="xl" borderStyle="dashed">
//                         <VStack gap={3}>
//                             <Heading size="md">No groups yet</Heading>
//                             <Text color="gray.500" textAlign="center">
//                                 You haven't joined any groups yet.
//                             </Text>
//                         </VStack>
//                     </Center>
//                 ) : (
//                     <Grid
//                         templateColumns={{
//                             base: "1fr",
//                             sm: "repeat(2, 1fr)",
//                             lg: "repeat(3, 1fr)",
//                         }}
//                         gap={5}
//                     >
//                         {groups.map((group) => (
//                             <Box
//                                 key={group.group_id}
//                                 as={RouterLink}
//                                 onClick={() => navigate(`/group/${group.group_id}`)}
//                                 p={5}
//                                 borderWidth="1px"
//                                 borderRadius="xl"
//                                 transition="all 0.2s"
//                                 _hover={{
//                                     shadow: "md",
//                                     borderColor: "blue.400",
//                                     transform: "translateY(-2px)",
//                                     textDecoration: "none",
//                                 }}
//                                 _focusVisible={{
//                                     outline: "2px solid",
//                                     outlineColor: "blue.400",
//                                     outlineOffset: "2px",
//                                 }}
//                             >
//                                 <Stack gap={5}>
//                                     <HStack justify="space-between" align="start">
//                                         <Heading size="md">{group.group_name}</Heading>

//                                         <Badge
//                                             colorScheme={roleColors[group.role]}
//                                             borderRadius="full"
//                                             px={2}
//                                             py={1}
//                                         >
//                                             {group.role}
//                                         </Badge>
//                                     </HStack>

//                                     <Text fontSize="sm" color="gray.500">
//                                         Joined {new Date(group.joined_at).toLocaleDateString()}
//                                     </Text>

//                                     <HStack
//                                         justify="space-between"
//                                         color="blue.500"
//                                         fontWeight="semibold"
//                                         fontSize="sm"
//                                     >
//                                         <Text>View group</Text>
//                                         <Text
//                                             transition="transform 0.2s"
//                                             _groupHover={{
//                                                 transform: "translateX(4px)",
//                                             }}
//                                         >
//                                             →
//                                         </Text>
//                                     </HStack>
//                                 </Stack>
//                             </Box>
//                         ))}
//                     </Grid>
//                 )}
//             </Stack>
//         </Container>
//     );
// };

// export default MyGroups;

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
                                        Joined: {new Date(group.joined_at).toLocaleDateString()}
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
