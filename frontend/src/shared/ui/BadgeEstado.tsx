import type { EstadoPedido } from "../../features/pedidos/types";

const ESTILOS: Record<EstadoPedido, string> = {
    PENDIENTE: "bg-yellow-100 text-yellow-800",
    EN_PREPARACION: "bg-blue-100 text-blue-800",
    ENTREGADO: "bg-green-100 text-green-800",
    CANCELADO: "bg-gray-200 text-gray-700",
};

const ETIQUETAS: Record<EstadoPedido, string> = {
    PENDIENTE: "Pendiente",
    EN_PREPARACION: "En preparación",
    ENTREGADO: "Entregado",
    CANCELADO: "Cancelado",
};

interface BadgeEstadoProps {
    estado: EstadoPedido;
}

export function BadgeEstado({ estado }: BadgeEstadoProps) {
    return (
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${ESTILOS[estado]}`}>
            {ETIQUETAS[estado]}
        </span>
    );
}