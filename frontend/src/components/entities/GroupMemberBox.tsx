import type { GroupMemberSchema } from "@/types/GroupMemberSchemas";
import { Avatar, Box, HStack, Text } from "@chakra-ui/react";

const GroupMemberBox = (groupMember: GroupMemberSchema) => {
    console.log(groupMember)
    return (
        <HStack border={"black 1px solid"} borderRadius={"4px"} p={"1rem"} w={"full"}>
            <Avatar.Root size="lg">
                <Avatar.Image />
                <Avatar.Fallback />
            </Avatar.Root>
            <Text>{groupMember.name}</Text>
            <Text position="absolute" right="10%">{groupMember.role}</Text>
        </HStack>
    );
};

export default GroupMemberBox;
