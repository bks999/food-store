import { useState, type SubmitEvent  } from "react";
import { handleApiError } from "../../../shared/api/handleApiError";
import { EstadoError } from "../../../shared/components/EstadoError";
import { EstadoVacio } from "../../../shared/components/EstadoVacio";
import { Paginacion } from "../../../shared/components/Paginacion";
import { Skeleton } from "../../../shared/components/Skeleton";
import { Button } from "../../../shared/ui/Button";
import { useCategorias } from "../../categorias/hooks/useCategorias";
import { ProductoCard } from "../components/ProductoCard";
import { useProductos } from "../hooks/useProductos";

const LIMIT = 6;

export function CatalogoPage() {
    const [pagina, setPagina] = useState(0);
    const [textoBusqueda, setTextoBusqueda] = useState("");
    const [search, setSearch] = useState("");
    const [categoriaId, setCategoriaId] = useState<number | undefined>(undefined);

    const categorias = useCategorias();
    const productos = useProductos({
        skip: pagina * LIMIT,
        limit: LIMIT,
        search: search || undefined,
        categoria_id: categoriaId,
    });

    const hayFiltros = search !== "" || categoriaId !== undefined;

    const totalPaginas = productos.data ? Math.ceil(productos.data.total / LIMIT) : 0;

    const buscar = (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSearch(textoBusqueda.trim());
        setPagina(0);
    };

    const limpiarFiltros = () => {
        setTextoBusqueda("");
        setSearch("");
        setCategoriaId(undefined);
        setPagina(0);
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">Catálogo</h1>

            <div className="flex flex-wrap items-end gap-3">
                <form onSubmit={buscar} className="flex flex-1 gap-2">
                    <input
                        type="search"
                        placeholder="Buscar por nombre…"
                        value={textoBusqueda}
                        onChange={(e) => {
                            const valor = e.target.value;
                            setTextoBusqueda(valor);
                            // Al vaciar el campo (o tocar la X del buscador) vuelve el catálogo completo
                            if (valor === "" && search !== "") {
                                setSearch("");
                                setPagina(0);
                            }
                        }}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-orange-400"
                    />
                    <Button type="submit">Buscar</Button>
                </form>

                <select
                    value={categoriaId ?? ""}
                    onChange={(e) => {
                        setCategoriaId(e.target.value ? Number(e.target.value) : undefined);
                        setPagina(0);
                    }}
                    className="rounded-lg border border-gray-300 bg-white px-3 py-2"
                    aria-label="Filtrar por categoría"
                >
                    <option value="">Todas las categorías</option>
                    {categorias.data?.map((c) => (
                        <option key={c.id} value={c.id}>
                            {c.nombre}
                        </option>
                    ))}
                </select>

                {hayFiltros && (
                    <Button variante="ghost" onClick={limpiarFiltros}>
                        Ver todo
                    </Button>
                )}
            </div>

            {search && (
                <p className="text-sm text-gray-600">
                    Resultados para <span className="font-semibold">“{search}”</span>
                    {productos.data && ` · ${productos.data.total} producto(s)`}
                </p>
            )}

            {productos.isPending ? (
                <Skeleton cantidad={LIMIT} />
            ) : productos.isError ? (
                <EstadoError
                    mensaje={handleApiError(productos.error)}
                    onReintentar={() => void productos.refetch()}
                />
            ) : productos.data.items.length === 0 ? (
                <EstadoVacio
                    titulo="No encontramos productos"
                    mensaje="Probá con otra búsqueda o categoría."
                    accion={
                        <Button variante="secondary" onClick={limpiarFiltros}>
                            Limpiar filtros
                        </Button>
                    }
                />
            ) : (
                <>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {productos.data.items.map((producto) => (
                            <ProductoCard key={producto.id} producto={producto} />
                        ))}
                    </div>
                    <Paginacion pagina={pagina} totalPaginas={totalPaginas} onCambiar={setPagina} />
                </>
            )}
        </div>
    );
}