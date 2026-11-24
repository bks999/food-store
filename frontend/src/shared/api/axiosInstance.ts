import axios from "axios";
import { useAuthStore } from "../../store/authStore";

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true,
});

const RUTAS_EXCLUIDAS = ["/auth/token", "/auth/me"];
const CUENTA_DESACTIVADA = "Cuenta de usuario desactivada";

api.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
        if (axios.isAxiosError<{ detail?: unknown }>(error) && error.response) {
            const { status, data } = error.response;
            const url = error.config?.url ?? "";

            const sesionVencida =
                status === 401 && !RUTAS_EXCLUIDAS.some((ruta) => url.includes(ruta));
            const cuentaDesactivada = status === 400 && data?.detail === CUENTA_DESACTIVADA;

            if (sesionVencida || cuentaDesactivada) {
                useAuthStore.getState().limpiarSesion();
            }
        }
        return Promise.reject(error);
    },
);