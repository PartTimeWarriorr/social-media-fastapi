import type { UserSchema } from "@/types/UserSchemas";

const getMe = async (): Promise<UserSchema | null> => {
    try {
        const res = await fetch("http://localhost:8000/user/me", {
            headers: {
                "Content-Type": "application/json",
            },
            credentials: "include",
        });

        if (!res.ok) {
            throw new Error("Error fetching self");
        }

        const data: UserSchema = await res.json();

        return data;
    } catch (err) {
        console.error(err);
    }

    return null;
};

export default getMe;
