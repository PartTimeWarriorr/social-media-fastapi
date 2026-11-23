import { useEffect, useState } from "react";
import DialogBoxButton from "./DialogBoxButton";
import { Input, VStack } from "@chakra-ui/react";
import { getGroupMembers } from "@/api/group";
import type { GroupMemberSchema } from "@/types/GroupMemberSchemas";
import GroupMemberBox from "../entities/GroupMemberBox";

interface ManageGroupMembersButtonProps {
    groupId: number;
}
const ManageGroupMembersButton = ({ groupId }: ManageGroupMembersButtonProps) => {
    const [open, setOpen] = useState(false);
    const [users, setUsers] = useState<GroupMemberSchema[]>([]);
    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!open) return;

        const fetchMembers = async () => {
            setLoading(true);

            try {
                const data = await getGroupMembers(groupId);
                setUsers(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchMembers();
    }, [open, groupId]);

    return (
        <DialogBoxButton
            openText="Manage Members"
            cancelText="Close"
            title="Manage Group Members"
            open={open}
            onOpenChange={setOpen}
        >
            <VStack align="stretch" gap="1rem">
                <Input name="query" type="text" placeholder="Search for users..." />
                <VStack>
                    {!loading &&
                        users.length > 0 &&
                        users.map((u) => <GroupMemberBox key={u.id} {...u} />)}
                </VStack>
            </VStack>
        </DialogBoxButton>
    );
};

export default ManageGroupMembersButton;
