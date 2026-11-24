import { useForm } from "@tanstack/react-form";
import { Button } from "../../../shared/ui/Button";
import { Input } from "../../../shared/ui/Input";
import type { Producto, ProductoStockUpdate } from "../types";

interface StockFormProps {
    producto: Producto;
    error: string | null;
    onGuardar: (datos: ProductoStockUpdate) => Promise<unknown>;
    onCancelar: () => void;
}

export function StockForm({ producto, error, onGuardar, onCancelar }: StockFormProps) {
    const form = useForm({
        defaultValues: { stock: producto.stock, disponible: producto.disponible },
        onSubmit: async ({ value }) => {
            await onGuardar(value);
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
                        onChange={(e) => field.handleChange(e.target.valueAsNumber)}
                        error={field.state.meta.errors[0]}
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