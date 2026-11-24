import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { handleApiError } from "../../../shared/api/handleApiError";
import { Button } from "../../../shared/ui/Button";
import { Card } from "../../../shared/ui/Card";
import { Input } from "../../../shared/ui/Input";
import { useAuthStore } from "../../../store/authStore";
import { register } from "../api/auth";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function RegisterPage() {
    const usuario = useAuthStore((s) => s.usuario);
    const login = useAuthStore((s) => s.login);
    const navigate = useNavigate();
    const [errorServidor, setErrorServidor] = useState<string | null>(null);

    const form = useForm({
        defaultValues: { username: "", full_name: "", email: "", password: "" },
        onSubmit: async ({ value }) => {
            setErrorServidor(null);
            try {
                await register(value);
                await login({ username: value.username, password: value.password });
                navigate("/", { replace: true });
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
                <h1 className="text-2xl font-bold">Crear cuenta</h1>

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
                            onChange: ({ value }) =>
                                value.trim().length < 3 ? "Mínimo 3 caracteres" : undefined,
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
                        name="full_name"
                        validators={{
                            onChange: ({ value }) => (value.trim() ? undefined : "Ingresá tu nombre"),
                        }}
                    >
                        {(field) => (
                            <Input
                                label="Nombre completo"
                                name={field.name}
                                autoComplete="name"
                                value={field.state.value}
                                onBlur={field.handleBlur}
                                onChange={(e) => field.handleChange(e.target.value)}
                                error={field.state.meta.isTouched ? field.state.meta.errors[0] : undefined}
                            />
                        )}
                    </form.Field>

                    <form.Field
                        name="email"
                        validators={{
                            onChange: ({ value }) => (EMAIL_REGEX.test(value) ? undefined : "Email inválido"),
                        }}
                    >
                        {(field) => (
                            <Input
                                label="Email"
                                type="email"
                                name={field.name}
                                autoComplete="email"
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
                            onChange: ({ value }) => (value.length < 8 ? "Mínimo 8 caracteres" : undefined),
                        }}
                    >
                        {(field) => (
                            <Input
                                label="Contraseña"
                                type="password"
                                name={field.name}
                                autoComplete="new-password"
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
                                {isSubmitting ? "Creando cuenta…" : "Registrarme"}
                            </Button>
                        )}
                    </form.Subscribe>
                </form>

                <p className="text-center text-sm text-gray-600">
                    ¿Ya tenés cuenta?{" "}
                    <Link to="/login" className="font-medium text-orange-600 hover:underline">
                        Ingresá
                    </Link>
                </p>
            </Card>
        </div>
    );
}