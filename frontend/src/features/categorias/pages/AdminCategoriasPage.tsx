import type { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { handleApiError } from "../../../shared/api/handleApiError";
import { Cargando } from "../../../shared/components/Cargando";
import { DataTable } from "../../../shared/components/DataTable";
import { EstadoError } from "../../../shared/components/EstadoError";
import { EstadoVacio } from "../../../shared/components/EstadoVacio";
import { Button } from "../../../shared/ui/Button";
import { Modal } from "../../../shared/ui/Modal";
import { CategoriaForm } from "../components/CategoriaForm";
import {
    useActualizarCategoria,
    useCategorias,
    useCrearCategoria,
    useEliminarCategoria,
} from "../hooks/useCategorias";
import type { Categoria, CategoriaCreate } from "../types";

type ModalState = { modo: "crear" } | { modo: "editar"; categoria: Categoria } | null;

export function AdminCategoriasPage() {
    const [modal, setModal] = useState<ModalState>(null);
    const categorias = useCategorias();
    const crear = useCrearCategoria();
    const actualizar = useActualizarCategoria();
    const eliminar = useEliminarCategoria();

    const cerrarModal = () => {
        setModal(null);
        crear.reset();
        actualizar.reset();
    };

    const guardar = async (datos: CategoriaCreate) => {
        if (modal?.modo === "editar") {
            await actualizar.mutateAsync({ id: modal.categoria.id, datos });
        } else {
            await crear.mutateAsync(datos);
        }
        cerrarModal();
    };

    const borrar = (categoria: Categoria) => {
        if (!window.confirm(`¿Dar de baja la categoría "${categoria.nombre}"?`)) return;
        eliminar.mutate(categoria.id);
    };

    const errorForm = crear.error ?? actualizar.error;

    const columns: ColumnDef<Categoria>[] = [
        { header: "Nombre", accessorKey: "nombre" },
        { header: "Descripción", cell: ({ row }) => row.original.descripcion ?? "—" },
        {
            header: "Acciones",
            cell: ({ row }) => (
                <div className="flex gap-2">
                    <Button
                        variante="secondary"
                        tamanio="sm"
                        onClick={() => setModal({ modo: "editar", categoria: row.original })}
                    >
                        Editar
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

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Categorías</h1>
                <Button onClick={() => setModal({ modo: "crear" })}>Nueva categoría</Button>
            </div>

            {eliminar.isError && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {handleApiError(eliminar.error)}
                </p>
            )}

            {categorias.isPending ? (
                <Cargando />
            ) : categorias.isError ? (
                <EstadoError
                    mensaje={handleApiError(categorias.error)}
                    onReintentar={() => void categorias.refetch()}
                />
            ) : categorias.data.length === 0 ? (
                <EstadoVacio titulo="No hay categorías" />
            ) : (
                <DataTable data={categorias.data} columns={columns} />
            )}

            <Modal
                abierto={modal !== null}
                titulo={modal?.modo === "editar" ? "Editar categoría" : "Nueva categoría"}
                onCerrar={cerrarModal}
            >
                {modal && (
                    <CategoriaForm
                        key={modal.modo === "editar" ? modal.categoria.id : "nueva"}
                        inicial={modal.modo === "editar" ? modal.categoria : undefined}
                        error={errorForm ? handleApiError(errorForm) : null}
                        onGuardar={guardar}
                        onCancelar={cerrarModal}
                    />
                )}
            </Modal>
        </div>
    );
}