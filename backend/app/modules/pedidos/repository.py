from datetime import datetime

from sqlalchemy import ColumnElement
from sqlmodel import Session, col, func, select

from app.core.base_repository import BaseRepository
from app.modules.pedidos.models import Pedido


class PedidoRepository(BaseRepository[Pedido]):
    def __init__(self, session: Session) -> None:
        super().__init__(session, Pedido)

    def list_by_usuario(
        self,
        usuario_id: int | None,
        *,
        estado: str | None = None,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[Pedido], int]:
        """Pedidos de un usuario. Con usuario_id=None devuelve los de todos (admin)."""
        filtros: list[ColumnElement[bool]] = []
        if usuario_id is not None:
            filtros.append(col(Pedido.usuario_id) == usuario_id)
        if estado is not None:
            filtros.append(col(Pedido.estado) == estado)

        total = self.session.exec(
            select(func.count()).select_from(Pedido).where(*filtros)
        ).one()

        statement = (
            select(Pedido)
            .where(*filtros)
            .order_by(col(Pedido.created_at).desc())
            .offset(skip)
            .limit(limit)
        )
        return list(self.session.exec(statement).all()), total

    def count_by_estado(self) -> dict[str, int]:
        statement = select(Pedido.estado, func.count()).group_by(col(Pedido.estado))
        return {estado: cantidad for estado, cantidad in self.session.exec(statement).all()}

    def count_desde(self, desde: datetime) -> int:
        statement = select(func.count()).select_from(Pedido).where(col(Pedido.created_at) >= desde)
        return self.session.exec(statement).one()

    def sum_total_by_estado(self, estado: str) -> float:
        statement = select(func.sum(col(Pedido.total))).where(col(Pedido.estado) == estado)
        resultado = self.session.exec(statement).one()
        return float(resultado or 0)