import { useForm } from "@tanstack/react-form";
import { Button } from "../../../shared/ui/Button";
import { Input } from "../../../shared/ui/Input";
import { Select } from "../../../shared/ui/Select";
import type { Categoria } from "../../categorias/types";
import type { Producto, ProductoCreate } from "../types";

interface ProductoFormProps {
    inicial?: Producto;
    categorias: Categoria[];
    error: string | null;
    onGuardar: (datos: ProductoCreate) => Promise<unknown>;
    onCancelar: () => void;
}

export function ProductoForm({
    inicial,
    categorias,
    error,
    onGuardar,
    onCancelar,
}: ProductoFormProps) {
    const form = useForm({
        defaultValues: {
            categoria_id: inicial?.categoria_id ?? categorias[0]?.id ?? 0,
            nombre: inicial?.nombre ?? "",
            descripcion: inicial?.descripcion ?? "",
            precio_base: inicial?.precio_base ?? 0,
            imagen_url: inicial?.imagen_url ?? "",
            stock: inicial?.stock ?? 0,
            disponible: inicial?.disponible ?? true,
        },
        onSubmit: async ({ value }) => {
            await onGuardar({
                categoria_id: value.categoria_id,
                nombre: value.nombre.trim(),
                descripcion: value.descripcion.trim() || null,
                precio_base: value.precio_base,
                imagen_url: value.imagen_url.trim() || null,
                stock: value.stock,
                disponible: value.disponible,
            });
        },
    });

    return (
        <form
            className="space-y-4"
            onSubmit={(e) => {
                e.preventDefault();
                void form.handleSubmit().catch(() => undefined);
            }}
        >
            <form.Field
                name="categoria_id"
                validators={{
                    onChange: ({ value }) => (value > 0 ? undefined : "Elegí una categoría"),
                }}
            >
                {(field) => (
                    <Select
                        label="Categoría"
                        name={field.name}
                        value={field.state.value}
                        onChange={(e) => field.handleChange(Number(e.target.value))}
                        error={field.state.meta.errors[0]}
                    >
                        {categorias.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.nombre}
                            </option>
                        ))}
                    </Select>
                )}
            </form.Field>

            <form.Field
                name="nombre"
                validators={{
                    onChange: ({ value }) => (value.trim() ? undefined : "Ingresá un nombre"),
                }}
            >
                {(field) => (
                    <Input
                        label="Nombre"
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        error={field.state.meta.isTouched ? field.state.meta.errors[0] : undefined}
                    />
                )}
            </form.Field>

            <form.Field name="descripcion">
                {(field) => (
                    <Input
                        label="Descripción (opcional)"
                        name={field.name}
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                    />
                )}
            </form.Field>

            <div className="grid grid-cols-2 gap-4">
                <form.Field
                    name="precio_base"
                    validators={{
                        onChange: ({ value }) =>
                            Number.isNaN(value) || value < 0 ? "Debe ser 0 o más" : undefined,
                    }}
                >
                    {(field) => (
                        <Input
                            label="Precio"
                            type="number"
                            min={0}
                            step="0.01"
                            name={field.name}
                            value={Number.isNaN(field.state.value) ? "" : field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(e) => field.handleChange(e.target.valueAsNumber)}
                            error={field.state.meta.errors[0]}
                        />
                    )}
                </form.Field>

                <form.Field
                    name="stock"
                    validators={{
                        onChange: ({ value }) =>
                            !Number.isInteger(value) || value < 0 ? "Entero, 0 o más" : undefined,
                    }}
                >
                    {(field) => (
                        <Input
                            label="Stock"
                            type="number"
                            min={0}
                            step="1"
                            name={field.name}
                            value={Number.isNaN(field.state.value) ? "" : field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(e) => field.handleChange(e.target.valueAsNumber)}
                            error={field.state.meta.errors[0]}
                        />
                    )}
                </form.Field>
            </div>

            <form.Field name="imagen_url">
                {(field) => (
                    <Input
                        label="URL de la imagen (opcional)"
                        name={field.name}
                        placeholder="https://…"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                    />
                )}
            </form.Field>

            <form.Field name="disponible">
                {(field) => (
                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            checked={field.state.value}
                            onChange={(e) => field.handleChange(e.target.checked)}
                            className="h-4 w-4 accent-orange-600"
                        />
                        Disponible para la venta
                    </label>
                )}
            </form.Field>

            {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

            <div className="flex justify-end gap-2">
                <Button variante="secondary" onClick={onCancelar}>
                    Cancelar
                </Button>
                <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting] as const}>
                    {([canSubmit, isSubmitting]) => (
                        <Button type="submit" disabled={!canSubmit || isSubmitting}>
                            {isSubmitting ? "Guardando…" : "Guardar"}
                        </Button>
                    )}
                </form.Subscribe>
            </div>
        </form>
    );
}