import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    cambiarEstadoPedido,
    cancelarPedido,
    crearPedido,
    getPedidos,
    getResumenPedidos,
    type PedidosParams,
} from "../api/pedidos";
import type { EstadoPedido, PedidoCreate } from "../types";

export function usePedidos(params: PedidosParams) {
    return useQuery({
        queryKey: ["pedidos", "lista", params],
        queryFn: () => getPedidos(params),
        placeholderData: keepPreviousData,
    });
}

export function useResumenPedidos() {
    return useQuery({
        queryKey: ["pedidos", "resumen"],
        queryFn: getResumenPedidos,
    });
}

/** Un pedido cambia el stock: se invalidan pedidos (incluye el resumen) y productos. */
function useInvalidarPedidosYProductos() {
    const queryClient = useQueryClient();
    return () => {
        void queryClient.invalidateQueries({ queryKey: ["pedidos"] });
        void queryClient.invalidateQueries({ queryKey: ["productos"] });
    };
}

export function useCrearPedido() {
    const invalidar = useInvalidarPedidosYProductos();
    return useMutation({
        mutationFn: (datos: PedidoCreate) => crearPedido(datos),
        onSuccess: invalidar,
    });
}

export function useCancelarPedido() {
    const invalidar = useInvalidarPedidosYProductos();
    return useMutation({
        mutationFn: (id: number) => cancelarPedido(id),
        onSuccess: invalidar,
    });
}

export function useCambiarEstadoPedido() {
    const invalidar = useInvalidarPedidosYProductos();
    return useMutation({
        mutationFn: ({ id, estado }: { id: number; estado: EstadoPedido }) =>
            cambiarEstadoPedido(id, estado),
        onSuccess: invalidar,
    });
}