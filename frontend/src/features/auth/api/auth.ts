import { api } from "../../../shared/api/axiosInstance";
import type { Usuario, UsuarioCreate } from "../../usuarios/types";
import type { LoginData } from "../types";

export async function login(datos: LoginData): Promise<void> {
    const form = new URLSearchParams();
    form.append("username", datos.username);
    form.append("password", datos.password);
    await api.post("/auth/token", form);
}

export async function logout(): Promise<void> {
    await api.post("/auth/logout");
}

export async function getMe(): Promise<Usuario> {
    const { data } = await api.get<Usuario>("/auth/me");
    return data;
}

export async function register(datos: UsuarioCreate): Promise<Usuario> {
    const { data } = await api.post<Usuario>("/auth/register", datos);
    return data;
}