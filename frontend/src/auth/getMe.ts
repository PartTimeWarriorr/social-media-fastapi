import type { UserSchema } from "@/types/UserSchemas";

const getMe = async (): Promise<UserSchema | null> => {
    try {
        const accessToken = localStorage.getItem("access_token");

        if (!accessToken) {
            throw new Error("No access token.");
        }

        const res = await fetch("http://localhost:8000/user/me", {
            headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json",
            },
        });

        if (!res.ok) {
            throw new Error("Error fetching self");
        }

        const data: UserSchema = await res.json();
        console.log(data);

        return data;
    } catch (err) {
        console.error(err);
    }

    return null;
};

export default getMe;
