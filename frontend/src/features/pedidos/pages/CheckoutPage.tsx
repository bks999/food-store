import { useForm } from "@tanstack/react-form";
import { Link, useNavigate } from "react-router-dom";
import { handleApiError } from "../../../shared/api/handleApiError";
import { EstadoVacio } from "../../../shared/components/EstadoVacio";
import { formatPrecio } from "../../../shared/utils/formato";
import { Button } from "../../../shared/ui/Button";
import { Card } from "../../../shared/ui/Card";
import { Input } from "../../../shared/ui/Input";
import { Select } from "../../../shared/ui/Select";
import { useCartStore } from "../../../store/cartStore";
import { useCrearPedido } from "../hooks/usePedidos";
import type { FormaPago } from "../types";

export function CheckoutPage() {
    const items = useCartStore((s) => s.items);
    const total = useCartStore((s) => s.total());
    const vaciar = useCartStore((s) => s.vaciar);
    const crearPedido = useCrearPedido();
    const navigate = useNavigate();

    const form = useForm({
        defaultValues: {
            direccion_entrega: "",
            forma_pago: "EFECTIVO" as FormaPago,
            notas: "",
        },
        onSubmit: async ({ value }) => {
            await crearPedido.mutateAsync({
                items: items.map((i) => ({ producto_id: i.producto_id, cantidad: i.cantidad })),
                forma_pago: value.forma_pago,
                direccion_entrega: value.direccion_entrega.trim(),
                notas: value.notas.trim() || null,
            });
            vaciar();
            navigate("/mis-pedidos");
        },
    });

    if (items.length === 0) {
        return (
            <EstadoVacio
                titulo="No hay nada para confirmar"
                mensaje="Tu carrito está vacío."
                accion={
                    <Link to="/">
                        <Button>Ver catálogo</Button>
                    </Link>
                }
            />
        );
    }

    return (
        <div className="grid gap-6 md:grid-cols-[1fr_320px]">
            <Card className="space-y-4 p-6">
                <h1 className="text-2xl font-bold">Confirmar pedido</h1>

                <form
                    className="space-y-4"
                    onSubmit={(e) => {
                        e.preventDefault();
                        void form.handleSubmit().catch(() => undefined);
                    }}
                >
                    <form.Field
                        name="direccion_entrega"
                        validators={{
                            onChange: ({ value }) => {
                                const largo = value.trim().length;
                                if (largo < 5) return "Mínimo 5 caracteres";
                                if (largo > 200) return "Máximo 200 caracteres";
                                return undefined;
                            },
                        }}
                    >
                        {(field) => (
                            <Input
                                label="Dirección de entrega"
                                name={field.name}
                                placeholder="Av. Corrientes 1234, CABA"
                                value={field.state.value}
                                onBlur={field.handleBlur}
                                onChange={(e) => field.handleChange(e.target.value)}
                                error={field.state.meta.isTouched ? field.state.meta.errors[0] : undefined}
                            />
                        )}
                    </form.Field>

                    <form.Field name="forma_pago">
                        {(field) => (
                            <Select
                                label="Forma de pago"
                                name={field.name}
                                value={field.state.value}
                                onChange={(e) => field.handleChange(e.target.value as FormaPago)}
                            >
                                <option value="EFECTIVO">Efectivo</option>
                                <option value="TRANSFERENCIA">Transferencia</option>
                            </Select>
                        )}
                    </form.Field>

                    <form.Field name="notas">
                        {(field) => (
                            <Input
                                label="Notas (opcional)"
                                name={field.name}
                                placeholder="Tocar timbre 3B"
                                value={field.state.value}
                                onBlur={field.handleBlur}
                                onChange={(e) => field.handleChange(e.target.value)}
                            />
                        )}
                    </form.Field>

                    {crearPedido.isError && (
                        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                            {handleApiError(crearPedido.error)}
                        </p>
                    )}

                    <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting] as const}>
                        {([canSubmit, isSubmitting]) => (
                            <Button type="submit" className="w-full" disabled={!canSubmit || isSubmitting}>
                                {isSubmitting ? "Confirmando…" : "Confirmar pedido"}
                            </Button>
                        )}
                    </form.Subscribe>
                </form>
            </Card>

            <Card className="h-fit space-y-3">
                <h2 className="font-semibold">Resumen</h2>
                {items.map((i) => (
                    <div key={i.producto_id} className="flex justify-between text-sm">
                        <span>
                            {i.cantidad} × {i.nombre}
                        </span>
                        <span>{formatPrecio(i.precio_unitario * i.cantidad)}</span>
                    </div>
                ))}
                <div className="flex justify-between border-t pt-3 font-bold">
                    <span>Total</span>
                    <span>{formatPrecio(total)}</span>
                </div>
            </Card>
        </div>
    );
}