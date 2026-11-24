import type { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { handleApiError } from "../../../shared/api/handleApiError";
import { Cargando } from "../../../shared/components/Cargando";
import { DataTable } from "../../../shared/components/DataTable";
import { EstadoError } from "../../../shared/components/EstadoError";
import { EstadoVacio } from "../../../shared/components/EstadoVacio";
import { BadgeEstado } from "../../../shared/ui/BadgeEstado";
import { Button } from "../../../shared/ui/Button";
import { Modal } from "../../../shared/ui/Modal";
import { formatFecha, formatPrecio } from "../../../shared/utils/formato";
import { DetallePedido } from "../components/DetallePedido";
import { useCambiarEstadoPedido, usePedidos } from "../hooks/usePedidos";
import type { EstadoPedido, Pedido } from "../types";

/** Siguiente estado al "avanzar" (RN-02). Los terminales no avanzan. */
const SIGUIENTE: Partial<Record<EstadoPedido, EstadoPedido>> = {
    PENDIENTE: "EN_PREPARACION",
    EN_PREPARACION: "ENTREGADO",
};

const ETIQUETA_AVANZAR: Partial<Record<EstadoPedido, string>> = {
    PENDIENTE: "Preparar",
    EN_PREPARACION: "Entregar",
};

const ESTADOS: EstadoPedido[] = ["PENDIENTE", "EN_PREPARACION", "ENTREGADO", "CANCELADO"];

export function AdminPedidosPage() {
    const [estado, setEstado] = useState<EstadoPedido | undefined>(undefined);
    const [seleccionado, setSeleccionado] = useState<Pedido | null>(null);
    const pedidos = usePedidos({ skip: 0, limit: 100, estado });
    const cambiarEstado = useCambiarEstadoPedido();

    const aplicar = (pedido: Pedido, nuevo: EstadoPedido) => {
        if (nuevo === "CANCELADO" && !window.confirm(`¿Cancelar el pedido #${pedido.id}?`)) return;
        cambiarEstado.mutate({ id: pedido.id, estado: nuevo });
    };

    const columns: ColumnDef<Pedido>[] = [
        { header: "#", accessorKey: "id" },
        { header: "Fecha", cell: ({ row }) => formatFecha(row.original.created_at) },
        { header: "Usuario", cell: ({ row }) => `#${row.original.usuario_id}` },
        { header: "Total", cell: ({ row }) => formatPrecio(row.original.total) },
        { header: "Estado", cell: ({ row }) => <BadgeEstado estado={row.original.estado} /> },
        {
            header: "Acciones",
            cell: ({ row }) => {
                const pedido = row.original;
                const siguiente = SIGUIENTE[pedido.estado];
                const terminal = pedido.estado === "ENTREGADO" || pedido.estado === "CANCELADO";
                return (
                    <div className="flex flex-wrap gap-2">
                        <Button variante="secondary" tamanio="sm" onClick={() => setSeleccionado(pedido)}>
                            Ver
                        </Button>
                        {siguiente && (
                            <Button
                                tamanio="sm"
                                disabled={cambiarEstado.isPending}
                                onClick={() => aplicar(pedido, siguiente)}
                            >
                                {ETIQUETA_AVANZAR[pedido.estado]}
                            </Button>
                        )}
                        {!terminal && (
                            <Button
                                variante="danger"
                                tamanio="sm"
                                disabled={cambiarEstado.isPending}
                                onClick={() => aplicar(pedido, "CANCELADO")}
                            >
                                Cancelar
                            </Button>
                        )}
                    </div>
                );
            },
        },
    ];

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-bold">Pedidos</h1>
                <select
                    value={estado ?? ""}
                    onChange={(e) =>
                        setEstado(e.target.value ? (e.target.value as EstadoPedido) : undefined)
                    }
                    className="rounded-lg border border-gray-300 bg-white px-3 py-2"
                    aria-label="Filtrar por estado"
                >
                    <option value="">Todos los estados</option>
                    {ESTADOS.map((e) => (
                        <option key={e} value={e}>
                            {e}
                        </option>
                    ))}
                </select>
            </div>

            {cambiarEstado.isError && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {handleApiError(cambiarEstado.error)}
                </p>
            )}

            {pedidos.isPending ? (
                <Cargando />
            ) : pedidos.isError ? (
                <EstadoError
                    mensaje={handleApiError(pedidos.error)}
                    onReintentar={() => void pedidos.refetch()}
                />
            ) : pedidos.data.items.length === 0 ? (
                <EstadoVacio titulo="No hay pedidos" mensaje="Probá con otro filtro de estado." />
            ) : (
                <DataTable data={pedidos.data.items} columns={columns} />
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