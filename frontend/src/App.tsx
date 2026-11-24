import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import type { ProductosPaginados } from "./features/productos/types";
import { api } from "./shared/api/axiosInstance";
import { handleApiError } from "./shared/api/handleApiError";
import { useAuthStore } from "./store/authStore";

function App() {
  const usuario = useAuthStore((s) => s.usuario);
  const cargando = useAuthStore((s) => s.cargando);
  const checkSession = useAuthStore((s) => s.checkSession);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  const productos = useQuery({
    queryKey: ["productos", "prueba"],
    queryFn: async () => (await api.get<ProductosPaginados>("/productos")).data,
  });

  return (
    <main className="min-h-screen bg-orange-50 p-8 space-y-4">
      <h1 className="text-3xl font-bold text-orange-600">Food Store — prueba</h1>

      <section className="rounded-xl bg-white p-4 shadow">
        <h2 className="font-semibold">Sesión</h2>
        {cargando ? (
          <p>Verificando…</p>
        ) : usuario ? (
          <p>{usuario.full_name} ({usuario.role})</p>
        ) : (
          <p>Sin sesión</p>
        )}
      </section>

      <section className="rounded-xl bg-white p-4 shadow">
        <h2 className="font-semibold">Catálogo</h2>
        {productos.isPending && <p>Cargando…</p>}
        {productos.isError && <p className="text-red-600">{handleApiError(productos.error)}</p>}
        {productos.data && <p>Productos en el catálogo: {productos.data.total}</p>}
      </section>
    </main>
  );
}

export default App;