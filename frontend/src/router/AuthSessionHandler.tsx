import AppContext from "@/AppContext";
import { useContext, useEffect } from "react";
import { Outlet, useNavigate } from "react-router";

const AuthSessionHandler = () => {
    const { setUser } = useContext(AppContext)!;
    const navigate = useNavigate();

    useEffect(() => {
        const handleLogout = () => {
            setUser(null);
            navigate("/login", { replace: true });
        };

        window.addEventListener("auth:logout", handleLogout);

        return () => {
            window.removeEventListener("auth:logout", handleLogout);
        }
    });

    return <Outlet/>
};

export default AuthSessionHandler;
