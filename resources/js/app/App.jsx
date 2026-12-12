import { Suspense, useMemo } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AuthContext } from "./contexts/AuthContext";
import PublicRoute from "./routes/PublicRoute";
import PreLoader from "./components/PreLoader";
import {
    ClientDetailPage,
    ClientFormPage,
    ClientsPage,
} from "./pages/ClientsPage";
import { ServicesPage } from "./pages/ServicesPage";

export default function App() {
    const isAuth = false;
    const contextValue = useMemo(() => ({ isAuth }), [isAuth]);

    return (
        <AuthContext.Provider value={contextValue}>
            <Suspense fallback={<PreLoader />}>
                <Routes>
                    <Route element={<PublicRoute />}>
                        <Route path="/" element={<Navigate to="/clients" replace />} />
                        <Route path="/clients" element={<ClientsPage />} />
                        <Route path="/services" element={<ServicesPage />} />
                        <Route path="/clients/new" element={<ClientFormPage />} />
                        <Route path="/clients/:clientId" element={<ClientDetailPage />} />
                        <Route path="/clients/:clientId/edit" element={<ClientFormPage />} />
                    </Route>
                </Routes>
            </Suspense>
        </AuthContext.Provider>
    );
}
