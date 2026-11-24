import axios from "axios";

interface ErrorDeValidacion {
    loc: (string | number)[];
    msg: string;
}

export function handleApiError(error: unknown): string {
    if (!axios.isAxiosError<{ detail?: unknown }>(error)) {
        return "Ocurrió un error inesperado.";
    }
    if (!error.response) {
        return "No se pudo conectar con el servidor. Verificá que el backend esté corriendo.";
    }

    const detail = error.response.data?.detail;

    if (typeof detail === "string") {
        return detail;
    }
    if (Array.isArray(detail) && detail.length > 0) {
        const primero = detail[0] as ErrorDeValidacion;
        const campo = primero.loc[primero.loc.length - 1];
        return `${campo}: ${primero.msg}`;
    }
    return `Error ${error.response.status}`;
}