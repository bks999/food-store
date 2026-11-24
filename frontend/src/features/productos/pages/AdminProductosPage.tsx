import type { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { handleApiError } from "../../../shared/api/handleApiError";
import { Cargando } from "../../../shared/components/Cargando";
import { DataTable } from "../../../shared/components/DataTable";
import { EstadoError } from "../../../shared/components/EstadoError";
import { EstadoVacio } from "../../../shared/components/EstadoVacio";
import { Button } from "../../../shared/ui/Button";
import { Modal } from "../../../shared/ui/Modal";
import { formatPrecio } from "../../../shared/utils/formato";
import { useCategorias } from "../../categorias/hooks/useCategorias";
import { ProductoForm } from "../components/ProductoForm";
import { StockForm } from "../components/StockForm";
import {
    useActualizarProducto,
    useActualizarStock,
    useCrearProducto,
    useEliminarProducto,
    useProductos,
} from "../hooks/useProductos";
import type { Producto, ProductoCreate, ProductoStockUpdate } from "../types";

type ModalState =
    | { modo: "crear" }
    | { modo: "editar"; producto: Producto }
    | { modo: "stock"; producto: Producto }
    | null;

export function AdminProductosPage() {
    const [modal, setModal] = useState<ModalState>(null);
    const productos = useProductos({ skip: 0, limit: 100 });
    const categorias = useCategorias();
    const crear = useCrearProducto();
    const actualizar = useActualizarProducto();
    const actualizarStock = useActualizarStock();
    const eliminar = useEliminarProducto();

    const cerrarModal = () => {
        setModal(null);
        crear.reset();
        actualizar.reset();
        actualizarStock.reset();
    };

    const guardarProducto = async (datos: ProductoCreate) => {
        if (modal?.modo === "editar") {
            await actualizar.mutateAsync({ id: modal.producto.id, datos });
        } else {
            await crear.mutateAsync(datos);
        }
        cerrarModal();
    };

    const guardarStock = async (datos: ProductoStockUpdate) => {
        if (modal?.modo !== "stock") return;
        await actualizarStock.mutateAsync({ id: modal.producto.id, datos });
        cerrarModal();
    };

    const borrar = (producto: Producto) => {
        if (!window.confirm(`¿Dar de baja "${producto.nombre}"?`)) return;
        eliminar.mutate(producto.id);
    };

    const errorProducto = crear.error ?? actualizar.error;

    const columns: ColumnDef<Producto>[] = [
        { header: "Nombre", accessorKey: "nombre" },
        { header: "Categoría", cell: ({ row }) => row.original.categoria.nombre },
        { header: "Precio", cell: ({ row }) => formatPrecio(row.original.precio_base) },
        { header: "Stock", accessorKey: "stock" },
        {
            header: "Disponible",
            cell: ({ row }) =>
                row.original.disponible ? (
                    <span className="font-medium text-green-700">Sí</span>
                ) : (
                    <span className="font-medium text-red-600">No</span>
                ),
        },
        {
            header: "Acciones",
            cell: ({ row }) => (
                <div className="flex flex-wrap gap-2">
                    <Button
                        variante="secondary"
                        tamanio="sm"
                        onClick={() => setModal({ modo: "editar", producto: row.original })}
                    >
                        Editar
                    </Button>
                    <Button
                        variante="secondary"
                        tamanio="sm"
                        onClick={() => setModal({ modo: "stock", producto: row.original })}
                    >
                        Stock
                    </Button>
                    <Button
                        variante="danger"
                        tamanio="sm"
                        disabled={eliminar.isPending}
                        onClick={() => borrar(row.original)}
                    >
                        Eliminar
                    </Button>
                </div>
            ),
        },
    ];

    const tituloModal =
        modal?.modo === "editar"
            ? "Editar producto"
            : modal?.modo === "stock"
                ? `Stock de ${modal.producto.nombre}`
                : "Nuevo producto";

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Productos</h1>
                <Button
                    onClick={() => setModal({ modo: "crear" })}
                    disabled={!categorias.data || categorias.data.length === 0}
                >
                    Nuevo producto
                </Button>
            </div>

            {eliminar.isError && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {handleApiError(eliminar.error)}
                </p>
            )}

            {productos.isPending ? (
                <Cargando />
            ) : productos.isError ? (
                <EstadoError
                    mensaje={handleApiError(productos.error)}
                    onReintentar={() => void productos.refetch()}
                />
            ) : productos.data.items.length === 0 ? (
                <EstadoVacio titulo="No hay productos" />
            ) : (
                <DataTable data={productos.data.items} columns={columns} />
            )}

            <Modal abierto={modal !== null} titulo={tituloModal} onCerrar={cerrarModal}>
                {modal?.modo === "stock" && (
                    <StockForm
                        key={modal.producto.id}
                        producto={modal.producto}
                        error={actualizarStock.error ? handleApiError(actualizarStock.error) : null}
                        onGuardar={guardarStock}
                        onCancelar={cerrarModal}
                    />
                )}
                {(modal?.modo === "crear" || modal?.modo === "editar") && (
                    <ProductoForm
                        key={modal.modo === "editar" ? modal.producto.id : "nuevo"}
                        inicial={modal.modo === "editar" ? modal.producto : undefined}
                        categorias={categorias.data ?? []}
                        error={errorProducto ? handleApiError(errorProducto) : null}
                        onGuardar={guardarProducto}
                        onCancelar={cerrarModal}
                    />
                )}
            </Modal>
        </div>
    );
}