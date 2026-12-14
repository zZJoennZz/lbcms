import { Suspense, useEffect, useMemo, useState } from "react";
import { Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { AuthContext } from "./contexts/AuthContext";
import PublicRoute from "./routes/PublicRoute";
import ProtectedRoute from "./routes/ProtectedRoute";
import AdminRoute from "./routes/AdminRoute";
import PreLoader from "./components/PreLoader";
import { ClientDetailPage, ClientFormPage, ClientsPage } from "./pages/ClientsPage";
import { ServicesPage } from "./pages/ServicesPage";
import { IndustriesPage } from "./pages/IndustriesPage";
import { PipelinePage } from "./pages/PipelinePage";
import { LoginPage } from "./pages/LoginPage";
import { UsersPage } from "./pages/UsersPage";
import { AccountPage } from "./pages/AccountPage";
import { getCurrentUser, logout } from "./services/authApi";

function WorkspaceNavigation({ user, onLogout }) {
    return <div className="workspace-navigation fixed bottom-4 right-5 z-[60] flex items-center gap-3 rounded-full border border-surface-300 bg-white px-4 py-2 shadow-card">
        <Link to="/account" className="text-xs font-semibold text-ink-soft">{user.first_name} {user.last_name}</Link>
        {user.is_admin && <Link to="/users" className="text-xs font-bold text-lime-700">Users</Link>}
        <button onClick={onLogout} className="text-xs font-bold text-rose-600">Sign out</button>
    </div>;
}

export default function App() {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        getCurrentUser().then(setUser).catch(() => setUser(null)).finally(() => setIsLoading(false));
    }, []);

    const contextValue = useMemo(() => ({ user, setUser, isAuth: Boolean(user), isLoading }), [user, isLoading]);

    const handleLogout = async () => {
        await logout();
        setUser(null);
        navigate("/login", { replace: true });
    };

    if (isLoading) return <PreLoader />;

    return (
        <AuthContext.Provider value={contextValue}>
            {user && <WorkspaceNavigation user={user} onLogout={handleLogout} />}
            <Suspense fallback={<PreLoader />}>
                <Routes>
                    <Route element={<PublicRoute redirectTo="/clients" />}>
                        <Route path="/login" element={<LoginPage />} />
                    </Route>
                    <Route element={<ProtectedRoute />}>
                        <Route path="/" element={<Navigate to="/clients" replace />} />
                        <Route path="/clients" element={<ClientsPage />} />
                        <Route path="/pipeline" element={<PipelinePage />} />
                        <Route path="/services" element={<ServicesPage />} />
                        <Route path="/industries" element={<IndustriesPage />} />
                        <Route path="/clients/new" element={<ClientFormPage />} />
                        <Route path="/clients/:clientId" element={<ClientDetailPage />} />
                        <Route path="/clients/:clientId/edit" element={<ClientFormPage />} />
                        <Route path="/account" element={<AccountPage />} />
                        <Route element={<AdminRoute />}>
                            <Route path="/users" element={<UsersPage />} />
                        </Route>
                    </Route>
                    <Route path="*" element={<Navigate to={user ? "/clients" : "/login"} replace />} />
                </Routes>
            </Suspense>
        </AuthContext.Provider>
    );
}
