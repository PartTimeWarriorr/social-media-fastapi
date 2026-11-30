import { addGroupMember } from "@/api/group";
import type { UserSchema } from "@/types/UserSchemas";
import { HStack, Box, Button, Text, Avatar } from "@chakra-ui/react";
interface AddGroupMemberBoxProps {
    groupId: number;
    user: UserSchema;
    onAdded: (userId: number) => void;
}
const AddGroupMemberBox = ({ groupId, user, onAdded }: AddGroupMemberBoxProps) => {
    const handleAddMember = async () => {
        try {
            await addGroupMember(groupId, user.id);
            onAdded(user.id);
        } catch (err) {
            console.log(err);
        }
    };
    return (
        <HStack
            justifyContent={"space-between"}
            border={"black 1px solid"}
            borderRadius={"4px"}
            p={"1rem"}
            gap={"auto"}
            display={"flex"}
            w={"full"}
        >
            <HStack gap="2">
                <Avatar.Root size="lg">
                    <Avatar.Image />
                    <Avatar.Fallback />
                </Avatar.Root>
                <Text>{user.name}</Text>
            </HStack>
            <Button onClick={() => handleAddMember()}>Add User</Button>
        </HStack>
    );
};

export default AddGroupMemberBox;
