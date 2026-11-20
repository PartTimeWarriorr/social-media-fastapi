type GroupMemberSchema = {
    joined_at: string;
    user_id: number;
    group_id: number;
    group_name: string;
    role: Role;
};

type Role = "member" | "moderator" | "owner";
