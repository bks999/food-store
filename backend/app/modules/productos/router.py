from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.core.deps import admin_required
from app.modules.categorias.service import CategoriaNoEncontrada
from app.modules.productos.schemas import (
    ProductoCreate,
    ProductoRead,
    ProductosPaginados,
    ProductoStockUpdate,
    ProductoUpdate,
)
from app.modules.productos.service import ProductoNoEncontrado, ProductoService
from app.modules.productos.unit_of_work import ProductoUnitOfWork


def get_producto_service() -> ProductoService:
    return ProductoService(ProductoUnitOfWork())


ServiceDep = Annotated[ProductoService, Depends(get_producto_service)]

router = APIRouter(prefix="/productos", tags=["productos"])

PRODUCTO_NO_ENCONTRADO = "Producto no encontrado"
CATEGORIA_NO_ENCONTRADA = "Categoría no encontrada"


@router.get("", response_model=ProductosPaginados)
def listar_productos(
    service: ServiceDep,
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    search: str | None = None,
    categoria_id: int | None = None,
    disponible: bool | None = None,
):
    return service.listar(
        search=search,
        categoria_id=categoria_id,
        disponible=disponible,
        skip=skip,
        limit=limit,
    )


@router.get("/{producto_id}", response_model=ProductoRead)
def obtener_producto(producto_id: int, service: ServiceDep):
    try:
        return service.obtener(producto_id)
    except ProductoNoEncontrado:
        raise HTTPException(status.HTTP_404_NOT_FOUND, PRODUCTO_NO_ENCONTRADO)


@router.post("", response_model=ProductoRead, status_code=status.HTTP_201_CREATED, dependencies=[admin_required])
def crear_producto(datos: ProductoCreate, service: ServiceDep):
    try:
        return service.crear(datos)
    except CategoriaNoEncontrada:
        raise HTTPException(status.HTTP_404_NOT_FOUND, CATEGORIA_NO_ENCONTRADA)


@router.put("/{producto_id}", response_model=ProductoRead, dependencies=[admin_required])
def actualizar_producto(producto_id: int, datos: ProductoUpdate, service: ServiceDep):
    try:
        return service.actualizar(producto_id, datos)
    except ProductoNoEncontrado:
        raise HTTPException(status.HTTP_404_NOT_FOUND, PRODUCTO_NO_ENCONTRADO)
    except CategoriaNoEncontrada:
        raise HTTPException(status.HTTP_404_NOT_FOUND, CATEGORIA_NO_ENCONTRADA)


@router.patch("/{producto_id}/stock", response_model=ProductoRead, dependencies=[admin_required])
def actualizar_stock(producto_id: int, datos: ProductoStockUpdate, service: ServiceDep):
    try:
        return service.actualizar_stock(producto_id, datos)
    except ProductoNoEncontrado:
        raise HTTPException(status.HTTP_404_NOT_FOUND, PRODUCTO_NO_ENCONTRADO)


@router.delete("/{producto_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[admin_required])
def eliminar_producto(producto_id: int, service: ServiceDep) -> None:
    try:
        service.eliminar(producto_id)
    except ProductoNoEncontrado:
        raise HTTPException(status.HTTP_404_NOT_FOUND, PRODUCTO_NO_ENCONTRADO)