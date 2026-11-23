export type GroupMembershipSchema = {
    joined_at: string;
    user_id: number;
    group_id: number;
    group_name: string;
    role: Role;
};

export type Role = "member" | "moderator" | "owner";

export type GroupMemberSchema = {
    id: number;
    name: string;
    is_admin: boolean;
    role: Role
}