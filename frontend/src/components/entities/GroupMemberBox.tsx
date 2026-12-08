import type { GroupMemberSchema, Role } from "@/types/GroupMemberSchemas";
import { Select, Button, Avatar, Box, HStack, Icon, Text } from "@chakra-ui/react";
import { createListCollection } from "@chakra-ui/react";
import { useState } from "react";
import { changeGroupMemberRole, removeGroupMember } from "@/api/group";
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

interface RoleDropdownProps {
    defaultRole: Role;
    onChangeRole: (r: Role) => void;
}

const RoleDropdown = ({ defaultRole, onChangeRole }: RoleDropdownProps) => {
    return (
        <Select.Root
            collection={roles}
            size="sm"
            width="8rem"
            value={[defaultRole]}
            onValueChange={(e) => onChangeRole(e.value[0] as Role)}
        >
            <Select.HiddenSelect />

            <Select.Control>
                <Select.Trigger>
                    <Select.ValueText
                        placeholder={roles.items.find((i) => i.value === defaultRole)?.label}
                    />
                </Select.Trigger>
                <Select.IndicatorGroup>
                    <Select.Indicator />
                </Select.IndicatorGroup>
            </Select.Control>

            <Select.Positioner>
                <Select.Content>
                    {roles.items.map((role) => (
                        <Select.Item item={role} key={role.value}>
                            {role.label}
                        </Select.Item>
                    ))}
                </Select.Content>
            </Select.Positioner>
        </Select.Root>
    );
};

const roles = createListCollection<{ label: string; value: Role }>({
    items: [
        { label: "Owner", value: "owner" },
        { label: "Moderator", value: "moderator" },
        { label: "Member", value: "member" },
    ],
});
