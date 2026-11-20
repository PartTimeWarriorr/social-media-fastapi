import { useNavigate, useParams } from "react-router";
import useFetch from "@/hooks/useFetch";
import { Button, Avatar, Card, Text, Box } from "@chakra-ui/react";
import type { UserSchema } from "@/types/UserSchemas";
import type ProfileParams from "@/types/ProfileParams";
import Feed from "./Feed";
import { useContext } from "react";
import AppContext from "@/AppContext";

const Profile = () => {
    const params = useParams<ProfileParams>();
    const { user } = useContext(AppContext)!;
    const isOwner = user?.id === params.id;
    const navigate = useNavigate();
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

    const handleClickEdit = () => {
        navigate(`/user/${params.id}/edit`);
    };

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
                    {isOwner && (
                        <Button
                            position="absolute"
                            top="1rem"
                            right="1rem"
                            onClick={handleClickEdit}
                        >
                            Edit Profile
                        </Button>
                    )}
                </Card.Header>
                <Card.Body>
                    <Text fontSize="l">{userData.biography}</Text>
                </Card.Body>
            </Card.Root>
            <Feed {...{ feedtype: "PUBLIC_USER", userId: params.id! }}></Feed>
        </>
    );
};

export default Profile;
