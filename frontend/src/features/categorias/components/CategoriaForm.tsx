import { useForm } from "@tanstack/react-form";
import { Button } from "../../../shared/ui/Button";
import { Input } from "../../../shared/ui/Input";
import type { Categoria, CategoriaCreate } from "../types";

interface CategoriaFormProps {
    inicial?: Categoria;
    error: string | null;
    onGuardar: (datos: CategoriaCreate) => Promise<unknown>;
    onCancelar: () => void;
}

export function CategoriaForm({ inicial, error, onGuardar, onCancelar }: CategoriaFormProps) {
    const form = useForm({
        defaultValues: {
            nombre: inicial?.nombre ?? "",
            descripcion: inicial?.descripcion ?? "",
        },
        onSubmit: async ({ value }) => {
            await onGuardar({
                nombre: value.nombre.trim(),
                descripcion: value.descripcion.trim() || null,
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
                name="nombre"
                validators={{
                    onChange: ({ value }) => {
                        const largo = value.trim().length;
                        if (largo < 2) return "Mínimo 2 caracteres";
                        if (largo > 100) return "Máximo 100 caracteres";
                        return undefined;
                    },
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
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                    />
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