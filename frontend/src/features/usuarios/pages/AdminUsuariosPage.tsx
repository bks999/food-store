import type { ColumnDef } from "@tanstack/react-table";
import { handleApiError } from "../../../shared/api/handleApiError";
import { Cargando } from "../../../shared/components/Cargando";
import { DataTable } from "../../../shared/components/DataTable";
import { EstadoError } from "../../../shared/components/EstadoError";
import { Button } from "../../../shared/ui/Button";
import { useAuthStore } from "../../../store/authStore";
import { useActivarUsuario, useDesactivarUsuario, useUsuarios } from "../hooks/useUsuarios";
import type { Usuario } from "../types";

export function AdminUsuariosPage() {
    const usuarioActual = useAuthStore((s) => s.usuario);
    const usuarios = useUsuarios();
    const activar = useActivarUsuario();
    const desactivar = useDesactivarUsuario();
    const error = activar.error ?? desactivar.error;

    const columns: ColumnDef<Usuario>[] = [
        { header: "Usuario", accessorKey: "username" },
        { header: "Nombre", accessorKey: "full_name" },
        { header: "Email", accessorKey: "email" },
        {
            header: "Rol",
            cell: ({ row }) => (
                <span className="rounded bg-gray-100 px-2 py-0.5 text-xs uppercase">
                    {row.original.role}
                </span>
            ),
        },
        {
            header: "Estado",
            cell: ({ row }) =>
                row.original.disabled ? (
                    <span className="font-medium text-red-600">Desactivado</span>
                ) : (
                    <span className="font-medium text-green-700">Activo</span>
                ),
        },
        {
            header: "Acciones",
            cell: ({ row }) => {
                const u = row.original;
                if (u.disabled) {
                    return (
                        <Button
                            tamanio="sm"
                            disabled={activar.isPending}
                            onClick={() => activar.mutate(u.id)}
                        >
                            Activar
                        </Button>
                    );
                }
                // El botón Desactivar no se muestra en la fila del usuario de la sesión.
                if (u.id === usuarioActual?.id) {
                    return <span className="text-xs text-gray-400">(vos)</span>;
                }
                return (
                    <Button
                        variante="danger"
                        tamanio="sm"
                        disabled={desactivar.isPending}
                        onClick={() => desactivar.mutate(u.id)}
                    >
                        Desactivar
                    </Button>
                );
            },
        },
    ];

    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold">Usuarios</h1>

            {error && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{handleApiError(error)}</p>
            )}

            {usuarios.isPending ? (
                <Cargando />
            ) : usuarios.isError ? (
                <EstadoError
                    mensaje={handleApiError(usuarios.error)}
                    onReintentar={() => void usuarios.refetch()}
                />
            ) : (
                <DataTable data={usuarios.data} columns={columns} />
            )}
        </div>
    );
}