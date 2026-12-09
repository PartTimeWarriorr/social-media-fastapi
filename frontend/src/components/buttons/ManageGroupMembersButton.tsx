import { useEffect, useState } from "react";
import DialogBoxButton from "./DialogBox";
import { HStack, Text, Button, Icon, Input, VStack, Tabs } from "@chakra-ui/react";
import { getGroupMembers } from "@/api/group";
import type { GroupMemberSchema } from "@/types/GroupMemberSchemas";
import GroupMemberBox from "../entities/GroupMemberBox";
import { GiBootKick } from "react-icons/gi";
import type { UserSchema } from "@/types/UserSchemas";
import { getUsers } from "@/api/user";
import AddGroupMemberBox from "../entities/AddGroupMemberBox";

interface ManageGroupMembersButtonProps {
    groupId: number;
}
type MemberTab = "manage" | "add";
const ManageGroupMembersButton = ({ groupId }: ManageGroupMembersButtonProps) => {
    const [open, setOpen] = useState(false);
    const [tab, setTab] = useState<MemberTab>("manage");
    return (
        <DialogBoxButton
            trigger={
                <Button variant={"outline"} size={"sm"}>
                    Manage Members
                </Button>
            }
            title="Manage Group Members"
            open={open}
            onOpenChange={(isOpen) => {
                setOpen(isOpen);
                if (!isOpen) {
                    setTab("manage");
                }
            }}
        >
            <Tabs.Root
                value={tab}
                onValueChange={(e) => setTab(e.value as MemberTab)}
                lazyMount={true}
                justify={"center"}
            >
                <Tabs.List>
                    <Tabs.Trigger value="manage">Manage</Tabs.Trigger>
                    <Tabs.Trigger value="add">Add</Tabs.Trigger>
                </Tabs.List>
                <Tabs.Content value="manage">
                    {tab === "manage" && <ManageMembersTab groupId={groupId} />}
                </Tabs.Content>
                <Tabs.Content value="add">
                    {tab === "add" && <AddMembersTab groupId={groupId} />}
                </Tabs.Content>
            </Tabs.Root>
        </DialogBoxButton>
    );
};

export default ManageGroupMembersButton;

const ManageMembersTab = ({ groupId }: ManageGroupMembersButtonProps) => {
    const [users, setUsers] = useState<GroupMemberSchema[]>([]);
    const [query, setQuery] = useState("");
    const [kicking, setKicking] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchMembers = async () => {
            setLoading(true);

            try {
                const data = await getGroupMembers(groupId, query);
                setUsers(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchMembers();
    }, [groupId, query]);
    return (
        <VStack align="stretch" gap="1rem">
            <HStack>
                <Input
                    name="query"
                    type="text"
                    placeholder="Search for users..."
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            setQuery(e.currentTarget.value);
                        }
                    }}
                />
                <Button
                    variant="ghost"
                    _hover={{ color: "red" }}
                    onClick={() => setKicking(!kicking)}
                    color={kicking ? "red" : ""}
                >
                    <Icon as={GiBootKick} boxSize={"2rem"} />
                </Button>
            </HStack>
            <VStack>
                {!loading &&
                    (users.length > 0 ? (
                        users.map((u) => (
                            <GroupMemberBox
                                key={u.id}
                                groupMember={u}
                                groupId={groupId}
                                kicking={kicking}
                                onRemoved={(memberId) => {
                                    setUsers((prev) => prev.filter((u) => u.id !== memberId));
                                }}
                            />
                        ))
                    ) : (
                        <Text>No users found.</Text>
                    ))}
            </VStack>
        </VStack>
    );
};

const AddMembersTab = ({ groupId }: ManageGroupMembersButtonProps) => {
    const [users, setUsers] = useState<UserSchema[]>([]);
    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchUsers = async () => {
            setLoading(true);
            try {
                const data = await getUsers(query);
                setUsers(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchUsers();
    }, [groupId, query]);

    return (
        <VStack align="stretch" gap="1rem">
            <HStack>
                <Input
                    name="query"
                    type="text"
                    placeholder="Search for users..."
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            setQuery(e.currentTarget.value);
                        }
                    }}
                />
            </HStack>
            <VStack>
                {!loading &&
                    (users.length > 0 ? (
                        users.map((u) => (
                            <AddGroupMemberBox
                                key={u.id}
                                groupId={groupId}
                                user={u}
                                // onAdded={(memberId) => {
                                // setUsers((prev) => prev.filter((u) => u.id !== memberId));
                                // }}
                                onAdded={() => {}}
                            />
                        ))
                    ) : (
                        <Text>No users found.</Text>
                    ))}
            </VStack>
        </VStack>
    );
};
