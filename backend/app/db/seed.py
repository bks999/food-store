from sqlmodel import Session, select

from app.core.database import create_all_tables
from app.core.security import hash_password
from app.core.unit_of_work import UnitOfWork
from app.db import base  # noqa: F401  (registra todos los modelos)
from app.modules.categorias.models import Categoria
from app.modules.productos.models import Producto
from app.modules.usuarios.models import Usuario

CATEGORIAS = [
    ("Pizzas", "Pizzas al molde y a la piedra"),
    ("Empanadas", "Empanadas al horno"),
    ("Bebidas", "Bebidas frías"),
]

# (nombre, categoría, precio_base, stock, descripción)
PRODUCTOS = [
    ("Muzzarella", "Pizzas", 9500, 20, "Salsa de tomate, muzzarella y aceitunas"),
    ("Napolitana", "Pizzas", 10500, 15, "Muzzarella, tomate en rodajas y ajo"),
    ("Fugazzeta", "Pizzas", 10000, 15, "Cebolla y muzzarella"),
    ("Carne suave", "Empanadas", 1500, 48, "Carne cortada a cuchillo"),
    ("Jamón y queso", "Empanadas", 1400, 48, "Jamón cocido y muzzarella"),
    ("Pollo", "Empanadas", 1500, 36, "Pollo, cebolla y morrón"),
    ("Agua mineral 500 ml", "Bebidas", 1200, 30, "Sin gas"),
    ("Gaseosa 1,5 L", "Bebidas", 3500, 24, "Cola"),
]


def seed_admin(session: Session) -> None:
    existe = session.exec(select(Usuario).where(Usuario.username == "admin")).first()
    if existe is not None:
        print("· admin ya existe")
        return
    session.add(
        Usuario(
            username="admin",
            full_name="Administrador",
            email="admin@foodstore.com",
            hashed_password=hash_password("Admin1234!"),
            role="admin",
        )
    )
    print("+ admin creado")


def seed_categorias(session: Session) -> dict[str, Categoria]:
    categorias: dict[str, Categoria] = {}
    for nombre, descripcion in CATEGORIAS:
        categoria = session.exec(select(Categoria).where(Categoria.nombre == nombre)).first()
        if categoria is None:
            categoria = Categoria(nombre=nombre, descripcion=descripcion)
            session.add(categoria)
            session.flush()
            print(f"+ categoría {nombre}")
        categorias[nombre] = categoria
    return categorias


def seed_productos(session: Session, categorias: dict[str, Categoria]) -> None:
    for nombre, nombre_categoria, precio, stock, descripcion in PRODUCTOS:
        existe = session.exec(select(Producto).where(Producto.nombre == nombre)).first()
        if existe is not None:
            continue
        session.add(
            Producto(
                nombre=nombre,
                categoria_id=categorias[nombre_categoria].id,
                precio_base=precio,
                stock=stock,
                descripcion=descripcion,
            )
        )
        print(f"+ producto {nombre}")


def main() -> None:
    create_all_tables()
    with UnitOfWork() as uow:
        seed_admin(uow.session)
        categorias = seed_categorias(uow.session)
        seed_productos(uow.session, categorias)
    print("Seed completado.")


if __name__ == "__main__":
    main()