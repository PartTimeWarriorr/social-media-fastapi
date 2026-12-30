import { apiRequest } from "@/api/requests";

const logout = () => {
    return apiRequest<void>("/user/logout", { method: "POST" });
};

export default logout;
