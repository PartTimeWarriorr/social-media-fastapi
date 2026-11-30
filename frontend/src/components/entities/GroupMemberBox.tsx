import type { GroupMemberSchema, Role } from "@/types/GroupMemberSchemas";
import { Button, Avatar, Box, HStack, Icon, Text } from "@chakra-ui/react";
import RoleDropdown from "./RoleDropdown";
import { useState } from "react";
import { changeGroupMemberRole, removeGroupMember } from "@/api/group";
import { GiBootKick } from "react-icons/gi";
import { IoCloseOutline } from "react-icons/io5";

interface GroupMemberBoxProps {
    groupId: number;
    groupMember: GroupMemberSchema;
    kicking: boolean;
    onRemoved: (userId: number) => void;
}
const GroupMemberBox = ({ groupId, groupMember, kicking, onRemoved }: GroupMemberBoxProps) => {
    const [role, setRole] = useState<Role>(groupMember.role);

    const handleRoleChange = async (newRole: Role) => {
        if (newRole === role) return;

        try {
            await changeGroupMemberRole(groupId, groupMember.id, { role: newRole });

            setRole(newRole);
        } catch (err) {
            console.error(err);
        }
    };

    const handleKickMember = async () => {
        try {
            await removeGroupMember(groupId, groupMember.id);
            onRemoved(groupMember.id);
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <HStack
            justifyContent={"space-between"}
            border={"black 1px solid"}
            borderRadius={"4px"}
            p={"1rem"}
            // gap={"auto"}
            display={"flex"}
            w={"full"}
        >
            <HStack gap="2">
                <Avatar.Root size="lg">
                    <Avatar.Image />
                    <Avatar.Fallback />
                </Avatar.Root>
                <Text>{groupMember.name}</Text>
            </HStack>
            <HStack gap="1">
                <RoleDropdown defaultRole={role} onChangeRole={(r) => handleRoleChange(r)} />
                <Box width={kicking ? "2rem" : 0} opacity={kicking ? 1 : 0} transition={"all 0.2s"}>
                    <Button
                        minW="2.5rem"
                        variant="ghost"
                        p={0}
                        color="red"
                        onClick={() => handleKickMember()}
                    >
                        <Icon as={IoCloseOutline} boxSize={"2rem"} />
                    </Button>
                </Box>
            </HStack>
        </HStack>
    );
};

export default GroupMemberBox;
