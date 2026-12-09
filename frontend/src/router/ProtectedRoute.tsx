import { useContext } from "react";
import AppContext from "@/AppContext";
import { Navigate, Outlet, useLocation } from "react-router";

const ProtectedRoute = () => {
    const { user } = useContext(AppContext)!;
    const location = useLocation();

    if (!user) return <Navigate to={"/login"} replace state={{ from: location }} />;

    return <Outlet />;
};

export default ProtectedRoute;
