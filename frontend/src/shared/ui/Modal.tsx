import type { ReactNode } from "react";

interface ModalProps {
    abierto: boolean;
    titulo: string;
    onCerrar: () => void;
    children: ReactNode;
}

export function Modal({ abierto, titulo, onCerrar, children }: ModalProps) {
    if (!abierto) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={onCerrar}
        >
            <div
                className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-semibold">{titulo}</h2>
                    <button
                        type="button"
                        onClick={onCerrar}
                        className="text-2xl leading-none text-gray-400 hover:text-gray-700"
                        aria-label="Cerrar"
                    >
                        ×
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}