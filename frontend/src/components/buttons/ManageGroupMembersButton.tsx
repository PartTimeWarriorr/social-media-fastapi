import { useEffect, useState } from "react";
import DialogBoxButton from "./DialogBoxButton";
import { Text, Button, Icon, Input, VStack } from "@chakra-ui/react";
import { getGroupMembers } from "@/api/group";
import type { GroupMemberSchema } from "@/types/GroupMemberSchemas";
import GroupMemberBox from "../entities/GroupMemberBox";
import { GiBootKick } from "react-icons/gi";

interface ManageGroupMembersButtonProps {
    groupId: number;
}
const ManageGroupMembersButton = ({ groupId }: ManageGroupMembersButtonProps) => {
    const [open, setOpen] = useState(false);
    const [users, setUsers] = useState<GroupMemberSchema[]>([]);
    const [query, setQuery] = useState("");
    const [kicking, setKicking] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!open) return;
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
    }, [open, groupId, query]);

    return (
        <DialogBoxButton
            openText="Manage Members"
            cancelText="Close"
            title="Manage Group Members"
            open={open}
            onOpenChange={(isOpen) => {
                setOpen(isOpen);
                if (!isOpen) {
                    setQuery("");
                    setKicking(false);
                }
            }}
            headerAction={
                <Button
                    variant="ghost"
                    _hover={{ color: "red" }}
                    onClick={() => setKicking(!kicking)}
                    color={kicking ? "red" : ""}
                >
                    <Icon as={GiBootKick} boxSize={"2rem"} />
                </Button>
            }
        >
            <VStack align="stretch" gap="1rem">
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
                <VStack>
                    {!loading && users.length > 0 ? (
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
                    )}
                </VStack>
            </VStack>
        </DialogBoxButton>
    );
};

export default ManageGroupMembersButton;
