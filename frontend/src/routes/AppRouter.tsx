import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { LoginPage } from "../features/auth/pages/LoginPage";
import { RegisterPage } from "../features/auth/pages/RegisterPage";
import { UnauthorizedPage } from "../features/auth/pages/UnauthorizedPage";
import { MainLayout } from "../shared/layout/MainLayout";
import { ProtectedRoute } from "./ProtectedRoute";

export function AppRouter() {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<MainLayout />}>
                    {/* Públicas */}
                    <Route path="/" element={<p>Catálogo (próximo bloque)</p>} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/unauthorized" element={<UnauthorizedPage />} />

                    {/* Con sesión */}
                    <Route element={<ProtectedRoute />}>
                        <Route path="/mis-pedidos" element={<p>Mis pedidos (próximo bloque)</p>} />
                    </Route>

                    {/* Solo admin */}
                    <Route element={<ProtectedRoute roles={["admin"]} />}>
                        <Route path="/admin/resumen" element={<p>Panel admin (bloque 3)</p>} />
                    </Route>

                    <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}