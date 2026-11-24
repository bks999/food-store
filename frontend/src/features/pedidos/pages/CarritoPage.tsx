import { Link, useNavigate } from "react-router-dom";
import { EstadoVacio } from "../../../shared/components/EstadoVacio";
import { formatPrecio } from "../../../shared/utils/formato";
import { Button } from "../../../shared/ui/Button";
import { Card } from "../../../shared/ui/Card";
import { useCartStore } from "../../../store/cartStore";

export function CarritoPage() {
    const items = useCartStore((s) => s.items);
    const cambiarCantidad = useCartStore((s) => s.cambiarCantidad);
    const quitar = useCartStore((s) => s.quitar);
    const vaciar = useCartStore((s) => s.vaciar);
    const total = useCartStore((s) => s.total());
    const navigate = useNavigate();

    if (items.length === 0) {
        return (
            <EstadoVacio
                titulo="Tu carrito está vacío"
                mensaje="Agregá productos desde el catálogo."
                accion={
                    <Link to="/">
                        <Button>Ver catálogo</Button>
                    </Link>
                }
            />
        );
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">Carrito</h1>

            <Card className="divide-y divide-gray-100 p-0">
                {items.map((item) => (
                    <div key={item.producto_id} className="flex flex-wrap items-center gap-4 p-4">
                        <div className="min-w-40 flex-1">
                            <p className="font-semibold">{item.nombre}</p>
                            <p className="text-sm text-gray-500">{formatPrecio(item.precio_unitario)} c/u</p>
                        </div>

                        <div className="flex items-center gap-2">
                            <Button
                                variante="secondary"
                                tamanio="sm"
                                onClick={() => cambiarCantidad(item.producto_id, item.cantidad - 1)}
                                aria-label="Restar uno"
                            >
                                −
                            </Button>
                            <span className="w-8 text-center font-medium">{item.cantidad}</span>
                            <Button
                                variante="secondary"
                                tamanio="sm"
                                onClick={() => cambiarCantidad(item.producto_id, item.cantidad + 1)}
                                aria-label="Sumar uno"
                            >
                                +
                            </Button>
                        </div>

                        <p className="w-28 text-right font-semibold">
                            {formatPrecio(item.precio_unitario * item.cantidad)}
                        </p>

                        <Button variante="ghost" tamanio="sm" onClick={() => quitar(item.producto_id)}>
                            Quitar
                        </Button>
                    </div>
                ))}
            </Card>

            <div className="flex flex-wrap items-center justify-between gap-4">
                <Button variante="secondary" onClick={vaciar}>
                    Vaciar carrito
                </Button>
                <div className="flex items-center gap-4">
                    <p className="text-xl">
                        Total: <span className="font-bold">{formatPrecio(total)}</span>
                    </p>
                    <Button onClick={() => navigate("/checkout")}>Confirmar pedido</Button>
                </div>
            </div>
        </div>
    );
}