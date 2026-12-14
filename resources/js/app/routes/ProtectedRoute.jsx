import { useContext } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import PreLoader from "../components/PreLoader";

export default function ProtectedRoute() {
    const { isAuth, isLoading } = useContext(AuthContext);
    const location = useLocation();

    if (isLoading) return <PreLoader />;

    return isAuth ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />;
}
