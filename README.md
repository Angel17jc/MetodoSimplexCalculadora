# Simplex Paso a Paso

Calculadora web del **método simplex** (simplex normal y **Dos Fases**) para **Maximizar y Minimizar**, que muestra **cada operación interna** una por una: la fila Z, la variable que entra, la prueba de razón, el pivote y cada operación de Gauss-Jordan.

> Proyecto estudiantil de la asignatura **Gestión de Proyectos de Software** · Facultad Ciencias de la Vida y Tecnologías · Universidad Laica Eloy Alfaro de Manabí. Sin fines de lucro, con fines educativos.

**En línea:** <https://metodo-simplex-calculadora.vercel.app> · Vercel desde `main`, con base de datos en Neon (guardar y compartir por enlace activados).

*Última actualización de este archivo: 2026-10-21.*

## Estado

| Sprint | Estado |
|---|---|
| 0 · Base | ✅ Completado |
| 1 · Simplex normal | ✅ Completado |
| 2 · Dos Fases | ✅ Completado |
| 3 · Exportar e importar | ✅ Completado |
| 4 · Entrega | ✅ Completado (2026-11-01) |

**Versión publicada:** `v1.0.0` · **Pruebas:** backend 312 · frontend 178 · punta a punta (Playwright) 5. Todas en verde.

¿Vas a continuar el proyecto? Empieza por **[docs/guia-para-continuar.md](docs/guia-para-continuar.md)**. El detalle de cada paso, quién lo hizo y su commit está en **[docs/avance.md](docs/avance.md)**.

## Qué hace

### Entrada

En **Calculadora** se escribe el modelo: tamaño (hasta **6 variables y 6 restricciones**), *Maximizar* o *Minimizar*, función objetivo y restricciones con `≤`, `≥` o `=`.

- Cada celda acepta blanco (= 0), enteros, negativos, decimales (`0.5` o `0,5`) y fracciones (`3/4`), de hasta **9 cifras**.
- No deja escribir letras, y marca la celda diciendo si falla el formato o el tamaño.
- No deja resolver un modelo con todo en cero.
- Avisa qué restricciones usarán variable artificial y con qué método se va a resolver.
- Atajos para cargar un ejemplo, e *Importar JSON* para recuperar un problema guardado.

### Resolución

| Método | Cuándo |
|---|---|
| **Simplex normal** | Todas las restricciones son `≤` con lado derecho ≥ 0 |
| **Dos Fases** | Hay alguna `≥` o `=` (Fase 1 con `Max W = −ΣA`) |

Detecta y explica: óptimo, óptimos múltiples, no acotado, infactible, restricción redundante, artificial básica en 0, solución degenerada y ciclos (regla de Bland).

**Todo el cálculo va con fracciones exactas** (`fractions.Fraction`): no hay redondeo. *Ver decimales* solo cambia cómo se muestra.

### La solución, paso a paso

- **Paso a paso** (por defecto): una operación a la vez, con la tabla resaltada y su explicación en español.
  - Controles en barra flotante: Inicio, Anterior, Siguiente, Siguiente iteración, Reproducir con velocidad y teclas ← →.
  - Recorrido de fases e iteraciones arriba, registro de la iteración al lado y grupos plegados en acordeón.
- **Ver todo:** el desarrollo entero seguido.
- **Editar modelo** desde la misma pantalla y volver a resolver.
- **Exportar JSON**, **Exportar PDF**, **Compartir enlace** (si hay base de datos) e **Imprimir**.

El **PDF** lleva el logo de la facultad y «Página X de N» en cada hoja, un cuadro con la universidad y los autores, y el desarrollo completo con las tablas.

### La tabla, como en clase

```
Base   Cb   b(X0)   x1   x2   H1   H2   A1   A2
```

Orden y nombres pedidos por el profesor: **Base** antes que **Cb**, el lado derecho como **b(X₀)** y las holguras y excesos con **H**.

## Tecnologías

| Parte | Tecnologías |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, React Router, TanStack Query, Zustand, React Hook Form, Zod, KaTeX, lucide |
| Backend | Python 3.11+, FastAPI, Pydantic v2, ReportLab (PDF); motor simplex propio con fracciones exactas |
| Base de datos (opcional) | PostgreSQL, SQLAlchemy 2, Alembic |
| Pruebas y calidad | pytest, SciPy (solo en pruebas), Ruff, mypy · Vitest, Testing Library, Playwright, oxlint |
| Infraestructura | Docker Compose, Nginx, GitHub Actions, Vercel, Neon |

## Inicio rápido con Docker

Requisitos: Docker con Docker Compose.

```bash
git clone https://github.com/Angel17jc/MetodoSimplexCalculadora.git
cd MetodoSimplexCalculadora   # quedas en develop
cp .env.example .env          # opcional: cambia puertos o credenciales
docker compose up --build
```

| Servicio | Dirección |
|---|---|
| Aplicación | <http://localhost:5173> |
| API (Swagger) | <http://localhost:8000/api/v1/docs> |

Los cambios en `frontend/src` y `backend/app` se recargan solos. Para detener: `docker compose down`.

## Desarrollo sin Docker

Requisitos: Python 3.11+ y Node.js 24. Hacen falta **dos terminales**.

### Backend

```bash
cd backend
python -m venv .venv
# Windows:        .venv\Scripts\activate
# Linux / macOS:  source .venv/bin/activate
pip install -e ".[dev,db]"
uvicorn app.main:app
```

La base de datos es opcional: sin `DATABASE_URL` la API funciona igual, solo se desactiva *Compartir enlace*.

> **No uses `--reload` en Windows** si tienes otra copia del paquete instalada en el Python global: el proceso hijo del recargador puede arrancar con ese intérprete y servir código viejo. Reinicia a mano tras cambiar el backend.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Vite reenvía `/api` a `http://localhost:8000`.

## Comandos frecuentes

| Qué | Dónde | Comando |
|---|---|---|
| Pruebas | `backend/` | `pytest` |
| Lint y formato | `backend/` | `ruff check .` · `ruff format .` |
| Tipos | `backend/` | `mypy app tests` |
| Regenerar `openapi.json` | `backend/` | `python -m app.scripts.exportar_openapi` |
| Crear migración | `backend/` | `alembic revision --autogenerate -m "descripción"` |
| Aplicar migraciones | `backend/` | `alembic upgrade head` |
| Pruebas | `frontend/` | `npm run test` |
| Lint | `frontend/` | `npm run lint` |
| Build | `frontend/` | `npm run build` |
| Punta a punta (levanta API y Vite) | `frontend/` | `npm run test:e2e` |
| Regenerar tipos de la API | `frontend/` | `npm run generar:tipos` |

`npm run test:e2e` usa el Python de `backend/.venv` (o el que indique `PYTHON`); la primera vez instala el navegador con `npx playwright install chromium`. Si los puertos 8000 o 5173 están ocupados, cámbialos con `PUERTO_API` y `PUERTO_WEB`.

**Si cambias un esquema de la API:** regenera `openapi.json` y después los tipos del frontend. La integración continua falla si quedan desactualizados.

## La API

Todo cuelga de `/api/v1`. Documentación interactiva en `/api/v1/docs`.

| Método y ruta | Qué hace |
|---|---|
| `GET /health` | Estado del servicio y si hay base de datos |
| `GET /ejemplos` | Problemas precargados, incluido el del profesor |
| `POST /resolver` | Resuelve y devuelve el desarrollo completo, paso a paso |
| `POST /exportar/json` | Devuelve el archivo `.simplex.json` del problema y su solución |
| `POST /exportar/pdf` | Devuelve el PDF con todo el desarrollo |
| `POST /importar` | Lee un `.simplex.json` y **vuelve a resolver** (no se fía de la solución del archivo) |
| `POST /problemas` · `GET /problemas/{slug}` | Guardar y abrir por enlace; necesita base de datos |

## Estructura

```
├── backend/                 API FastAPI, motor simplex, migraciones y pruebas
│   ├── app/
│   │   ├── api/v1/          rutas: sistema, resolver, exportación, ejemplos, problemas
│   │   ├── simplex/         el motor y el explicador (código puro, sin FastAPI ni BD)
│   │   ├── schemas/         contrato de la API (Pydantic)
│   │   ├── services/        resolución y ejemplos
│   │   ├── exportacion/     archivo .simplex.json y PDF (+ recursos/)
│   │   ├── repositories/    guardar y abrir problemas
│   │   ├── ejemplos/        problemas precargados (.simplex.json)
│   │   ├── db/              modelos y sesión (opcional)
│   │   └── proyecto.py      universidad, asignatura y autores
│   └── openapi.json         contrato generado
├── frontend/                React + Vite
│   ├── e2e/                 pruebas de punta a punta (Playwright)
│   └── src/
│       ├── pages/           Calculadora, Solución, Ejemplos, Historial, Nosotros
│       ├── features/
│       │   ├── modelo/      formulario, validación y laterales de la calculadora
│       │   ├── solucion/    tabla, panel de operación, controles y vistas
│       │   └── nosotros/    tarjetas del equipo
│       ├── components/      diálogo de confirmación, encabezado y pie
│       ├── stores/          estado con Zustand (modelo, paso a paso, vista)
│       └── lib/             cliente y tipos de la API, historial, datos del proyecto
├── docs/                    avance, guía, algoritmo, rediseño, wireframes y despliegue
├── docker-compose.yml       desarrollo
└── docker-compose.prod.yml  producción
```

## Ramas

| Rama | Para qué |
|---|---|
| `develop` | **Rama por defecto.** Donde se trabaja y la más actualizada; al clonar, caes aquí |
| `feature/…` | Trabajo diario, desde `develop`, y vuelve a `develop` con Pull Request |
| `main` | Solo despliegue. Recibe `develop` con `--ff-only`, sin commits de merge |

## Documentación

| Archivo | Para qué |
|---|---|
| [docs/guia-para-continuar.md](docs/guia-para-continuar.md) | **Empieza aquí si retomas el proyecto:** estado, arquitectura, decisiones y lo que falta |
| [docs/avance.md](docs/avance.md) | Qué se hizo, quién y en qué commit; el registro vivo |
| [docs/manual.md](docs/manual.md) | Manual de uso de la calculadora, para estudiantes y docentes |
| [docs/demo.md](docs/demo.md) | Guion de la sustentación: qué mostrar, quién lo dice y el plan B |
| [docs/algoritmo.md](docs/algoritmo.md) | De dónde sale el algoritmo y en qué archivo está cada regla |
| [PLAN.md](PLAN.md) | Alcance, algoritmo, arquitectura, sprints y plan de commits |
| [AGENTS.md](AGENTS.md) | Reglas del repositorio para asistentes de IA (Claude Code lo lee desde `CLAUDE.md`) |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Ramas, convención de commits y revisiones |
| [docs/rediseno/README.md](docs/rediseno/README.md) | Especificación del diseño «Grafito»: paleta, tipografía y pantallas |
| [docs/wireframes.md](docs/wireframes.md) | Bocetos de las pantallas |
| [docs/despliegue-vercel.md](docs/despliegue-vercel.md) | **El despliegue que está en uso:** Vercel + Neon |
| [docs/despliegue-render.md](docs/despliegue-render.md) | Alternativa con Render (Docker) y Neon |
| [docs/despliegue.md](docs/despliegue.md) | Instalación con Docker en el servidor de la facultad |
