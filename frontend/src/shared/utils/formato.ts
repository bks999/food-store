const formatoPrecio = new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
});

export function formatPrecio(valor: number): string {
    return formatoPrecio.format(valor);
}

export function formatFecha(iso: string): string {
    // El backend guarda en UTC; si la fecha llega sin zona horaria, se la agregamos.
    const conZona = /Z|[+-]\d{2}:\d{2}$/.test(iso) ? iso : `${iso}Z`;
    return new Date(conZona).toLocaleString("es-AR", {
        dateStyle: "short",
        timeStyle: "short",
    });
}