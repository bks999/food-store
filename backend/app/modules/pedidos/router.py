from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.core.deps import CurrentUser, admin_required
from app.modules.pedidos.schemas import (
    CambioEstado,
    EstadoPedido,
    PedidoCreate,
    PedidoRead,
    PedidosPaginados,
    ResumenPedidos,
)
from app.modules.pedidos.service import (
    PedidoAjeno,
    PedidoNoEncontrado,
    PedidoService,
    ProductoNoDisponible,
    ProductoRepetido,
    StockInsuficiente,
    TransicionInvalida,
)
from app.modules.pedidos.unit_of_work import PedidoUnitOfWork
from app.modules.productos.service import ProductoNoEncontrado


def get_pedido_service() -> PedidoService:
    return PedidoService(PedidoUnitOfWork())


ServiceDep = Annotated[PedidoService, Depends(get_pedido_service)]

router = APIRouter(prefix="/pedidos", tags=["pedidos"])

NO_ENCONTRADO = "Pedido no encontrado"
AJENO = "El pedido pertenece a otro usuario"


@router.post("", response_model=PedidoRead, status_code=status.HTTP_201_CREATED)
def crear_pedido(datos: PedidoCreate, user: CurrentUser, service: ServiceDep):
    try:
        return service.crear(datos, user.id)
    except ProductoNoEncontrado:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Producto no encontrado")
    except (ProductoRepetido, ProductoNoDisponible, StockInsuficiente) as e:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, str(e))


@router.get("", response_model=PedidosPaginados)
def listar_pedidos(
    user: CurrentUser,
    service: ServiceDep,
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    estado: EstadoPedido | None = None,
):
    return service.listar(user, estado=estado, skip=skip, limit=limit)


# Debe declararse ANTES de /{pedido_id}
@router.get("/resumen", response_model=ResumenPedidos, dependencies=[admin_required])
def resumen_pedidos(service: ServiceDep):
    return service.resumen()


@router.get("/{pedido_id}", response_model=PedidoRead)
def obtener_pedido(pedido_id: int, user: CurrentUser, service: ServiceDep):
    try:
        return service.obtener(pedido_id, user)
    except PedidoNoEncontrado:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NO_ENCONTRADO)
    except PedidoAjeno:
        raise HTTPException(status.HTTP_403_FORBIDDEN, AJENO)


@router.patch("/{pedido_id}/estado", response_model=PedidoRead, dependencies=[admin_required])
def cambiar_estado(pedido_id: int, datos: CambioEstado, service: ServiceDep):
    try:
        return service.cambiar_estado(pedido_id, datos.estado)
    except PedidoNoEncontrado:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NO_ENCONTRADO)
    except TransicionInvalida as e:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, str(e))


@router.patch("/{pedido_id}/cancelar", response_model=PedidoRead)
def cancelar_pedido(pedido_id: int, user: CurrentUser, service: ServiceDep):
    try:
        return service.cancelar(pedido_id, user)
    except PedidoNoEncontrado:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NO_ENCONTRADO)
    except PedidoAjeno:
        raise HTTPException(status.HTTP_403_FORBIDDEN, AJENO)
    except TransicionInvalida as e:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, str(e))