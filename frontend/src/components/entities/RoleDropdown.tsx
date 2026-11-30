import { createListCollection, Select } from "@chakra-ui/react";
import type { Role } from "@/types/GroupMemberSchemas";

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

export default RoleDropdown;

const roles = createListCollection<{ label: string; value: Role }>({
    items: [
        { label: "Owner", value: "owner" },
        { label: "Moderator", value: "moderator" },
        { label: "Member", value: "member" },
    ],
});
