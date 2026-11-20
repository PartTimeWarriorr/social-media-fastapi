import { Button, Card, Avatar, Box, Text } from "@chakra-ui/react";
import { useParams } from "react-router";
import SideBar from "../buttons/SideBar";
import Feed from "./Feed";
import useFetch from "@/hooks/useFetch";
import type { GroupSchema } from "@/types/GroupSchemas";
import { useEffect, useState } from "react";
import { getGroup, getGroupMembership } from "@/api/group";
import { getGroupPictureUrl } from "@/api/group";

type GroupParams = {
    id: string;
};

const Group = () => {
    const params = useParams<GroupParams>();
    const groupId = Number(params.id);
    const hasValidGroupId = Number.isInteger(groupId);
    const [group, setGroup] = useState<GroupSchema | null>(null);
    const [membership, setMembership] = useState<GroupMemberSchema | null>(null);

    const handleClickEdit = () => {};

    useEffect(() => {
        getGroup(Number(params.id))
            .then((data) => setGroup(data))
            .catch((err) => console.error(err));

        getGroupMembership(Number(params.id))
            .then((data) => setMembership(data))
            .catch((err) => console.error(err));
    }, [params.id]);

    return (
        <>
            <Card.Root bg="green/40" width="50%" m="auto">
                <Box width="100%" height="4rem" bg="white" />
                <Card.Header>
                    <Avatar.Root
                        size="full"
                        w="10rem"
                        h="10rem"
                        mt="-3.5rem"
                        borderStyle="solid"
                        borderColor="white"
                        borderWidth="3px"
                    >
                        <Avatar.Image
                            src={hasValidGroupId ? getGroupPictureUrl(groupId) : undefined}
                            alt={group?.name}
                        />
                        <Avatar.Fallback />
                    </Avatar.Root>
                    <Text fontSize="2xl">{group?.name}</Text>
                    {(membership?.role === "moderator" || membership?.role === "owner") && (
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
                    <Text fontSize="l">{group?.description}</Text>
                </Card.Body>
            </Card.Root>
            <SideBar />
            <Feed {...{ feedtype: "GROUP", groupId: params.id! }} />
        </>
    );
};

export default Group;
