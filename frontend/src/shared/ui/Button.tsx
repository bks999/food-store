import type { ButtonHTMLAttributes } from "react";

type Variante = "primary" | "secondary" | "danger" | "ghost";
type Tamanio = "sm" | "md";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variante?: Variante;
    tamanio?: Tamanio;
}

const ESTILOS_VARIANTE: Record<Variante, string> = {
    primary: "bg-orange-600 text-white hover:bg-orange-700",
    secondary: "border border-gray-300 bg-white text-gray-800 hover:bg-gray-50",
    danger: "bg-red-600 text-white hover:bg-red-700",
    ghost: "text-gray-700 hover:bg-gray-100",
};

const ESTILOS_TAMANIO: Record<Tamanio, string> = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2",
};

export function Button({
    variante = "primary",
    tamanio = "md",
    className = "",
    type = "button",
    ...props
}: ButtonProps) {
    return (
        <button
            type={type}
            className={`rounded-lg font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${ESTILOS_VARIANTE[variante]} ${ESTILOS_TAMANIO[tamanio]} ${className}`}
            {...props}
        />
    );
}