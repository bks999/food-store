from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.deps import AdminUser, admin_required
from app.modules.usuarios.schemas import UserPublic
from app.modules.usuarios.service import (
    AutoDesactivacion,
    UsuarioNoEncontrado,
    UsuarioService,
)
from app.modules.usuarios.unit_of_work import UsuarioUnitOfWork


def get_usuario_service() -> UsuarioService:
    return UsuarioService(UsuarioUnitOfWork())


ServiceDep = Annotated[UsuarioService, Depends(get_usuario_service)]

router = APIRouter(prefix="/admin/usuarios", tags=["usuarios"])

NO_ENCONTRADO = "Usuario no encontrado"


@router.get("", response_model=list[UserPublic], dependencies=[admin_required])
def listar_usuarios(service: ServiceDep):
    return service.listar()


@router.post("/{usuario_id}/activar", response_model=UserPublic, dependencies=[admin_required])
def activar_usuario(usuario_id: int, service: ServiceDep):
    try:
        return service.activar(usuario_id)
    except UsuarioNoEncontrado:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NO_ENCONTRADO)


@router.post("/{usuario_id}/desactivar", response_model=UserPublic)
def desactivar_usuario(usuario_id: int, admin: AdminUser, service: ServiceDep):
    try:
        return service.desactivar(usuario_id, admin.id)
    except UsuarioNoEncontrado:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NO_ENCONTRADO)
    except AutoDesactivacion:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "No podés desactivar tu propia cuenta")