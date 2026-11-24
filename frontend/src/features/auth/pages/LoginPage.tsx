import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { handleApiError } from "../../../shared/api/handleApiError";
import { Button } from "../../../shared/ui/Button";
import { Card } from "../../../shared/ui/Card";
import { Input } from "../../../shared/ui/Input";
import { useAuthStore } from "../../../store/authStore";

export function LoginPage() {
    const usuario = useAuthStore((s) => s.usuario);
    const login = useAuthStore((s) => s.login);
    const navigate = useNavigate();
    const location = useLocation();
    const [errorServidor, setErrorServidor] = useState<string | null>(null);

    const destino = (location.state as { from?: string } | null)?.from ?? "/";

    const form = useForm({
        defaultValues: { username: "", password: "" },
        onSubmit: async ({ value }) => {
            setErrorServidor(null);
            try {
                await login(value);
                navigate(destino, { replace: true });
            } catch (error) {
                setErrorServidor(handleApiError(error));
            }
        },
    });

    if (usuario) {
        return <Navigate to="/" replace />;
    }

    return (
        <div className="mx-auto max-w-sm">
            <Card className="space-y-4 p-6">
                <h1 className="text-2xl font-bold">Ingresar</h1>

                <form
                    className="space-y-4"
                    onSubmit={(e) => {
                        e.preventDefault();
                        void form.handleSubmit();
                    }}
                >
                    <form.Field
                        name="username"
                        validators={{
                            onChange: ({ value }) => (value.trim() ? undefined : "Ingresá tu usuario"),
                        }}
                    >
                        {(field) => (
                            <Input
                                label="Usuario"
                                name={field.name}
                                autoComplete="username"
                                value={field.state.value}
                                onBlur={field.handleBlur}
                                onChange={(e) => field.handleChange(e.target.value)}
                                error={field.state.meta.isTouched ? field.state.meta.errors[0] : undefined}
                            />
                        )}
                    </form.Field>

                    <form.Field
                        name="password"
                        validators={{
                            onChange: ({ value }) => (value ? undefined : "Ingresá tu contraseña"),
                        }}
                    >
                        {(field) => (
                            <Input
                                label="Contraseña"
                                type="password"
                                name={field.name}
                                autoComplete="current-password"
                                value={field.state.value}
                                onBlur={field.handleBlur}
                                onChange={(e) => field.handleChange(e.target.value)}
                                error={field.state.meta.isTouched ? field.state.meta.errors[0] : undefined}
                            />
                        )}
                    </form.Field>

                    {errorServidor && (
                        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{errorServidor}</p>
                    )}

                    <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting] as const}>
                        {([canSubmit, isSubmitting]) => (
                            <Button type="submit" className="w-full" disabled={!canSubmit || isSubmitting}>
                                {isSubmitting ? "Ingresando…" : "Ingresar"}
                            </Button>
                        )}
                    </form.Subscribe>
                </form>

                <p className="text-center text-sm text-gray-600">
                    ¿No tenés cuenta?{" "}
                    <Link to="/register" className="font-medium text-orange-600 hover:underline">
                        Registrate
                    </Link>
                </p>
            </Card>
        </div>
    );
}