import { useState } from "react";
import { Link } from "react-router-dom";
import { handleApiError } from "../../../shared/api/handleApiError";
import { Cargando } from "../../../shared/components/Cargando";
import { EstadoError } from "../../../shared/components/EstadoError";
import { EstadoVacio } from "../../../shared/components/EstadoVacio";
import { Paginacion } from "../../../shared/components/Paginacion";
import { BadgeEstado } from "../../../shared/ui/BadgeEstado";
import { Button } from "../../../shared/ui/Button";
import { Card } from "../../../shared/ui/Card";
import { Modal } from "../../../shared/ui/Modal";
import { formatFecha, formatPrecio } from "../../../shared/utils/formato";
import { DetallePedido } from "../components/DetallePedido";
import { useCancelarPedido, usePedidos } from "../hooks/usePedidos";
import type { Pedido } from "../types";

const LIMIT = 10;

export function MisPedidosPage() {
    const [pagina, setPagina] = useState(0);
    const [seleccionado, setSeleccionado] = useState<Pedido | null>(null);
    const pedidos = usePedidos({ skip: pagina * LIMIT, limit: LIMIT });
    const cancelar = useCancelarPedido();

    const cancelarPedido = (pedido: Pedido) => {
        if (!window.confirm(`¿Cancelar el pedido #${pedido.id}?`)) return;
        cancelar.mutate(pedido.id, {
            onSuccess: (actualizado) => {
                if (seleccionado?.id === actualizado.id) setSeleccionado(actualizado);
            },
        });
    };

    if (pedidos.isPending) return <Cargando />;
    if (pedidos.isError) {
        return (
            <EstadoError
                mensaje={handleApiError(pedidos.error)}
                onReintentar={() => void pedidos.refetch()}
            />
        );
    }

    const totalPaginas = Math.ceil(pedidos.data.total / LIMIT);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">Mis pedidos</h1>

            {cancelar.isError && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {handleApiError(cancelar.error)}
                </p>
            )}

            {pedidos.data.items.length === 0 ? (
                <EstadoVacio
                    titulo="Todavía no hiciste pedidos"
                    accion={
                        <Link to="/">
                            <Button>Ver catálogo</Button>
                        </Link>
                    }
                />
            ) : (
                <div className="space-y-3">
                    {pedidos.data.items.map((pedido) => (
                        <Card key={pedido.id} className="flex flex-wrap items-center gap-4">
                            <div className="flex-1">
                                <p className="font-semibold">Pedido #{pedido.id}</p>
                                <p className="text-sm text-gray-500">
                                    {formatFecha(pedido.created_at)} · {pedido.items.length} producto(s)
                                </p>
                            </div>
                            <BadgeEstado estado={pedido.estado} />
                            <p className="w-28 text-right font-bold">{formatPrecio(pedido.total)}</p>
                            <div className="flex gap-2">
                                <Button variante="secondary" tamanio="sm" onClick={() => setSeleccionado(pedido)}>
                                    Ver detalle
                                </Button>
                                {pedido.estado === "PENDIENTE" && (
                                    <Button
                                        variante="danger"
                                        tamanio="sm"
                                        disabled={cancelar.isPending}
                                        onClick={() => cancelarPedido(pedido)}
                                    >
                                        Cancelar
                                    </Button>
                                )}
                            </div>
                        </Card>
                    ))}
                    <Paginacion pagina={pagina} totalPaginas={totalPaginas} onCambiar={setPagina} />
                </div>
            )}

            <Modal
                abierto={seleccionado !== null}
                titulo={seleccionado ? `Pedido #${seleccionado.id}` : ""}
                onCerrar={() => setSeleccionado(null)}
            >
                {seleccionado && <DetallePedido pedido={seleccionado} />}
            </Modal>
        </div>
    );
}