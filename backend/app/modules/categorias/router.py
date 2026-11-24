from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.deps import admin_required
from app.modules.categorias.schemas import (
    CategoriaCreate,
    CategoriaRead,
    CategoriaUpdate,
)
from app.modules.categorias.service import (
    CategoriaNoEncontrada,
    CategoriaService,
    NombreDuplicado,
)
from app.modules.categorias.unit_of_work import CategoriaUnitOfWork


def get_categoria_service() -> CategoriaService:
    return CategoriaService(CategoriaUnitOfWork())


ServiceDep = Annotated[CategoriaService, Depends(get_categoria_service)]

router = APIRouter(prefix="/categorias", tags=["categorias"])

NO_ENCONTRADA = "Categoría no encontrada"
DUPLICADA = "Ya existe una categoría con ese nombre"


@router.get("", response_model=list[CategoriaRead])
def listar_categorias(service: ServiceDep):
    return service.listar()


@router.get("/{categoria_id}", response_model=CategoriaRead)
def obtener_categoria(categoria_id: int, service: ServiceDep):
    try:
        return service.obtener(categoria_id)
    except CategoriaNoEncontrada:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NO_ENCONTRADA)


@router.post("", response_model=CategoriaRead, status_code=status.HTTP_201_CREATED, dependencies=[admin_required])
def crear_categoria(datos: CategoriaCreate, service: ServiceDep):
    try:
        return service.crear(datos)
    except NombreDuplicado:
        raise HTTPException(status.HTTP_409_CONFLICT, DUPLICADA)


@router.put("/{categoria_id}", response_model=CategoriaRead, dependencies=[admin_required])
def actualizar_categoria(categoria_id: int, datos: CategoriaUpdate, service: ServiceDep):
    try:
        return service.actualizar(categoria_id, datos)
    except CategoriaNoEncontrada:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NO_ENCONTRADA)
    except NombreDuplicado:
        raise HTTPException(status.HTTP_409_CONFLICT, DUPLICADA)


@router.delete("/{categoria_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[admin_required])
def eliminar_categoria(categoria_id: int, service: ServiceDep) -> None:
    try:
        service.eliminar(categoria_id)
    except CategoriaNoEncontrada:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NO_ENCONTRADA)