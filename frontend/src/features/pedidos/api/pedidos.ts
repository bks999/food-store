import { api } from "../../../shared/api/axiosInstance";
import type {
    EstadoPedido,
    Pedido,
    PedidoCreate,
    PedidosPaginados,
    ResumenPedidos,
} from "../types";

export interface PedidosParams {
    skip: number;
    limit: number;
    estado?: EstadoPedido;
}

export async function getPedidos(params: PedidosParams): Promise<PedidosPaginados> {
    const { data } = await api.get<PedidosPaginados>("/pedidos", { params });
    return data;
}

export async function crearPedido(datos: PedidoCreate): Promise<Pedido> {
    const { data } = await api.post<Pedido>("/pedidos", datos);
    return data;
}

export async function cambiarEstadoPedido(id: number, estado: EstadoPedido): Promise<Pedido> {
    const { data } = await api.patch<Pedido>(`/pedidos/${id}/estado`, { estado });
    return data;
}

export async function cancelarPedido(id: number): Promise<Pedido> {
    const { data } = await api.patch<Pedido>(`/pedidos/${id}/cancelar`);
    return data;
}

export async function getResumenPedidos(): Promise<ResumenPedidos> {
    const { data } = await api.get<ResumenPedidos>("/pedidos/resumen");
    return data;
}