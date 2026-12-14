import { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";

export default function AdminRoute() {
    const { user } = useContext(AuthContext);

    return user?.is_admin ? <Outlet /> : <Navigate to="/clients" replace />;
}
