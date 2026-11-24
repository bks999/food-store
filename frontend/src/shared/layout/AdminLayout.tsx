import { NavLink, Outlet } from "react-router-dom";

const SECCIONES = [
    { to: "/admin/resumen", label: "Resumen" },
    { to: "/admin/categorias", label: "Categorías" },
    { to: "/admin/productos", label: "Productos" },
    { to: "/admin/pedidos", label: "Pedidos" },
    { to: "/admin/usuarios", label: "Usuarios" },
];

export function AdminLayout() {
    return (
        <div className="space-y-6">
            <nav className="flex flex-wrap gap-2 border-b border-gray-200 pb-3">
                {SECCIONES.map((s) => (
                    <NavLink
                        key={s.to}
                        to={s.to}
                        className={({ isActive }) =>
                            `rounded-lg px-3 py-1.5 text-sm font-medium ${isActive ? "bg-gray-900 text-white" : "text-gray-700 hover:bg-gray-100"
                            }`
                        }
                    >
                        {s.label}
                    </NavLink>
                ))}
            </nav>
            <Outlet />
        </div>
    );
}