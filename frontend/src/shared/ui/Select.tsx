import type { SelectHTMLAttributes } from "react";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
    label: string;
    error?: string;
}

export function Select({ label, error, id, className = "", children, ...props }: SelectProps) {
    const selectId = id ?? props.name;
    return (
        <div className="space-y-1">
            <label htmlFor={selectId} className="block text-sm font-medium text-gray-700">
                {label}
            </label>
            <select
                id={selectId}
                className={`w-full rounded-lg border bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-orange-400 ${error ? "border-red-400" : "border-gray-300"
                    } ${className}`}
                {...props}
            >
                {children}
            </select>
            {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
    );
}