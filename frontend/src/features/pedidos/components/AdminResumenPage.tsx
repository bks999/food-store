import { handleApiError } from "../../../shared/api/handleApiError";
import { Cargando } from "../../../shared/components/Cargando";
import { EstadoError } from "../../../shared/components/EstadoError";
import { formatPrecio } from "../../../shared/utils/formato";
import { TarjetaResumen } from "../components/TarjetaResumen";
import { useResumenPedidos } from "../hooks/usePedidos";

export function AdminResumenPage() {
    const resumen = useResumenPedidos();

    if (resumen.isPending) return <Cargando />;
    if (resumen.isError) {
        return (
            <EstadoError
                mensaje={handleApiError(resumen.error)}
                onReintentar={() => void resumen.refetch()}
            />
        );
    }

    const r = resumen.data;
    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold">Resumen del negocio</h1>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <TarjetaResumen titulo="Pedidos de hoy" valor={r.pedidos_hoy} />
                <TarjetaResumen
                    titulo="Ingresos (entregados)"
                    valor={formatPrecio(r.ingresos_entregados)}
                    color="text-green-700"
                />
                <TarjetaResumen titulo="Pendientes" valor={r.pendientes} color="text-yellow-700" />
                <TarjetaResumen titulo="En preparación" valor={r.en_preparacion} color="text-blue-700" />
                <TarjetaResumen titulo="Entregados" valor={r.entregados} color="text-green-700" />
                <TarjetaResumen titulo="Cancelados" valor={r.cancelados} color="text-gray-600" />
            </div>
        </div>
    );
}