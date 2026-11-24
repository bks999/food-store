import { Link } from "react-router-dom";
import { Card } from "../../../shared/ui/Card";

export function UnauthorizedPage() {
    return (
        <Card className="mx-auto max-w-md space-y-3 p-8 text-center">
            <h1 className="text-2xl font-bold">Sin permiso</h1>
            <p className="text-gray-600">No tenés permisos para ver esta página.</p>
            <Link to="/" className="inline-block font-medium text-orange-600 hover:underline">
                Volver al inicio
            </Link>
        </Card>
    );
}