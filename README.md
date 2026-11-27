# Food Store — Sistema de pedidos de comida

Trabajo Práctico Integrador · Programación 4 · TUPaD (UTN)

Aplicación web para un negocio de comidas: los clientes se registran, recorren el catálogo, arman un carrito y confirman pedidos; el administrador gestiona categorías, productos, stock, pedidos y usuarios.

- **Repositorio:** https://github.com/bks999/food-store
- **Video de demostración:** https://drive.google.com/file/d/1DVvz6rZUrfjQ5vxHmRMCW2BkyFD-Y8FQ/view?usp=drive_link

**Autora:** Sol Yoon

## Tecnologías

| Parte | Stack |
|---|---|
| Backend | Python 3.11–3.13, FastAPI, SQLModel, SQLite (desarrollo) o PostgreSQL, JWT en cookie HttpOnly, bcrypt |
| Frontend | React 19, TypeScript (strict), Vite, Tailwind CSS 4, TanStack Query / Form / Table, Zustand, Axios, React Router |

## Requisitos

- **Python 3.11, 3.12 o 3.13** (SQLModel 0.0.22 no funciona con 3.14)
- **Node.js 20.19** o superior
- **pnpm 9** o superior (`npm install -g pnpm`)
- Opcional: **PostgreSQL 15** o superior (por defecto se usa SQLite y no hace falta instalar nada)

## Estructura

```
food-store/
├── backend/    API REST (FastAPI + SQLModel)
└── frontend/   Aplicación web (React + TypeScript + Vite)
```

## Clonar el repositorio

```bash
git clone https://github.com/bks999/food-store.git
cd food-store
```

## Backend

### Instalación

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# Linux / macOS
source venv/bin/activate

pip install -r requirements.txt
```

### Variables de entorno

Copiar `backend/.env.example` a `backend/.env`:

| Variable | Descripción | Valor de ejemplo |
|---|---|---|
| `DATABASE_URL` | Conexión a la base | `sqlite:///./foodstore.db` |
| `SECRET_KEY` | Clave para firmar el JWT (mínimo 32 caracteres) | `cambiar-esta-clave-de-al-menos-32-caracteres` |
| `ALGORITHM` | Algoritmo del JWT | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Duración de la sesión | `30` |
| `FRONTEND_ORIGIN` | Origen permitido por CORS | `http://localhost:5173` |

Para usar PostgreSQL, crear la base `foodstore_db` y cambiar la URL:
`DATABASE_URL=postgresql://usuario:contraseña@localhost:5432/foodstore_db`

### Carga inicial (seed)

```bash
python -m app.db.seed
```

Crea el usuario administrador, 3 categorías y 8 productos con stock. Es idempotente: se puede ejecutar varias veces sin duplicar datos.

### Ejecución

```bash
uvicorn app.main:app --reload
```

- API: http://localhost:8000/api/v1
- Documentación: http://localhost:8000/docs y http://localhost:8000/redoc

## Frontend

### Instalación y variables de entorno

```bash
cd frontend
pnpm install
```

Copiar `frontend/.env.example` a `frontend/.env`:

| Variable | Descripción | Valor |
|---|---|---|
| `VITE_API_URL` | URL base de la API | `http://localhost:8000/api/v1` |

> Usar `localhost` (no `127.0.0.1`) para que la cookie de sesión funcione entre frontend y backend.

### Ejecución

```bash
pnpm build   # verifica los tipos y compila
pnpm dev     # servidor de desarrollo
```

Abrir http://localhost:5173 (el backend tiene que estar corriendo).

## Usuario del seed

| Usuario | Contraseña | Rol |
|---|---|---|
| `admin` | `Admin1234!` | admin |

Los clientes se crean desde la pantalla de registro (rol `user`).

## Arquitectura

**Backend:** módulos por dominio (`auth`, `usuarios`, `categorias`, `productos`, `pedidos`) con la cadena Router → Service → Unit of Work → Repository → Model. El commit lo hace únicamente el `__exit__` del Unit of Work: crear un pedido (descuento de stock y líneas) y cancelarlo (restitución de stock) ocurren en una sola transacción.

**Frontend:** organizado por features (`auth`, `categorias`, `productos`, `pedidos`, `usuarios`), cada una con `pages`, `components`, `hooks`, `api` y `types`; lo transversal en `shared/`, el estado del cliente en `store/` (Zustand con `persist`) y las rutas en `routes/` (`ProtectedRoute` por sesión y rol). Los datos del servidor se manejan con TanStack Query; la sesión viaja en una cookie HttpOnly que el frontend nunca lee.