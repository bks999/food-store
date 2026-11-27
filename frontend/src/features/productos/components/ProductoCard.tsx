import { formatPrecio } from "../../../shared/utils/formato";
import { Button } from "../../../shared/ui/Button";
import { Card } from "../../../shared/ui/Card";
import { useCartStore } from "../../../store/cartStore";
import type { Producto } from "../types";
import { useState} from "react";

interface ProductoCardProps {
    producto: Producto;
}

export function ProductoCard({ producto }: ProductoCardProps) {
    const [imagenRota, setImagenRota] = useState(false);
    const agregar = useCartStore((s) => s.agregar);
    const enCarrito = useCartStore(
        (s) => s.items.find((i) => i.producto_id === producto.id)?.cantidad ?? 0,
    );

    const sinStock = producto.stock === 0;
    const limiteAlcanzado = enCarrito >= producto.stock;
    const puedeAgregar = producto.disponible && !sinStock && !limiteAlcanzado;

    let textoBoton = "Agregar al carrito";
    if (!producto.disponible) textoBoton = "No disponible";
    else if (sinStock) textoBoton = "Sin stock";
    else if (limiteAlcanzado) textoBoton = "Máximo en el carrito";

    return (
        <Card className="flex flex-col">
            {producto.imagen_url && !imagenRota ? (
                <img
                    src={producto.imagen_url}
                    alt={producto.nombre}
                    className="mb-3 h-40 w-full rounded-lg object-cover"
                    onError={() => setImagenRota(true)}
                />
            ) : (
                <div className="mb-3 flex h-40 items-center justify-center rounded-lg bg-orange-100 text-5xl">
                    🍽️
                </div>
            )}

            <span className="text-xs font-medium uppercase text-orange-600">
                {producto.categoria.nombre}
            </span>
            <h3 className="text-lg font-semibold">{producto.nombre}</h3>
            {producto.descripcion && (
                <p className="mt-1 text-sm text-gray-600">{producto.descripcion}</p>
            )}

            <div className="mt-auto flex items-end justify-between pt-4">
                <div>
                    <p className="text-xl font-bold">{formatPrecio(producto.precio_base)}</p>
                    <p className="text-xs text-gray-500">Stock: {producto.stock}</p>
                </div>
                <Button
                    tamanio="sm"
                    disabled={!puedeAgregar}
                    onClick={() =>
                        agregar({
                            producto_id: producto.id,
                            nombre: producto.nombre,
                            precio_unitario: producto.precio_base,
                        })
                    }
                >
                    {textoBoton}
                </Button>
            </div>
        </Card>
    );
}