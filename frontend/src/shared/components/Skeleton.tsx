interface SkeletonProps {
    cantidad?: number;
}

export function Skeleton({ cantidad = 6 }: SkeletonProps) {
    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: cantidad }, (_, i) => (
                <div key={i} className="animate-pulse rounded-xl border border-gray-200 bg-white p-4">
                    <div className="mb-3 h-32 rounded-lg bg-gray-200" />
                    <div className="mb-2 h-4 w-2/3 rounded bg-gray-200" />
                    <div className="h-4 w-1/3 rounded bg-gray-200" />
                </div>
            ))}
        </div>
    );
}