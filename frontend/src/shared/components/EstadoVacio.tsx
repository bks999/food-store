import type { ReactNode } from "react";

interface EstadoVacioProps {
    titulo: string;
    mensaje?: string;
    accion?: ReactNode;
}

export function EstadoVacio({ titulo, mensaje, accion }: EstadoVacioProps) {
    return (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
            <p className="text-lg font-semibold text-gray-800">{titulo}</p>
            {mensaje && <p className="mt-1 text-gray-500">{mensaje}</p>}
            {accion && <div className="mt-4">{accion}</div>}
        </div>
    );
}