import { useParams } from "react-router";
import useFetch from "@/hooks/useFetch";
import { Avatar, Card, Text, Box } from "@chakra-ui/react";
import type UserSchema from "@/types/UserSchema";
import type ProfileParams from "@/types/ProfileParams";
import Feed from "./Feed";

const Profile = () => {
    const params = useParams<ProfileParams>();
    const {
        data: userData,
        error,
        loading,
    } = useFetch<UserSchema>(`http://127.0.0.1:8000/user/${params.id}`);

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
                            src={`http://127.0.0.1:8000/user/${params.id}/picture`}
                            alt={userData.name}
                        />
                        <Avatar.Fallback />
                    </Avatar.Root>
                    <Text fontSize="2xl">{userData.name}</Text>
                </Card.Header>
                <Card.Body>
                    <Text fontSize="l">{userData.biography}</Text>
                </Card.Body>
            </Card.Root>
            <Feed areUserPosts={true} userId={params.id!}></Feed>
        </>
    );
};

export default Profile;
