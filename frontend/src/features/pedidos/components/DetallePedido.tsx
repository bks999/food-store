import { BadgeEstado } from "../../../shared/ui/BadgeEstado";
import { formatFecha, formatPrecio } from "../../../shared/utils/formato";
import type { Pedido } from "../types";

interface DetallePedidoProps {
    pedido: Pedido;
}

export function DetallePedido({ pedido }: DetallePedidoProps) {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">{formatFecha(pedido.created_at)}</span>
                <BadgeEstado estado={pedido.estado} />
            </div>

            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                <dt className="text-gray-500">Dirección</dt>
                <dd>{pedido.direccion_entrega}</dd>
                <dt className="text-gray-500">Forma de pago</dt>
                <dd>{pedido.forma_pago === "EFECTIVO" ? "Efectivo" : "Transferencia"}</dd>
                {pedido.notas && (
                    <>
                        <dt className="text-gray-500">Notas</dt>
                        <dd>{pedido.notas}</dd>
                    </>
                )}
            </dl>

            <table className="w-full text-sm">
                <thead className="border-b text-left text-gray-500">
                    <tr>
                        <th className="py-2">Producto</th>
                        <th className="py-2 text-right">Cant.</th>
                        <th className="py-2 text-right">Precio</th>
                        <th className="py-2 text-right">Subtotal</th>
                    </tr>
                </thead>
                <tbody>
                    {pedido.items.map((item) => (
                        <tr key={item.producto_id} className="border-b border-gray-100">
                            <td className="py-2">{item.nombre_producto}</td>
                            <td className="py-2 text-right">{item.cantidad}</td>
                            <td className="py-2 text-right">{formatPrecio(item.precio_unitario)}</td>
                            <td className="py-2 text-right">{formatPrecio(item.subtotal)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <p className="text-right text-lg">
                Total: <span className="font-bold">{formatPrecio(pedido.total)}</span>
            </p>
        </div>
    );
}