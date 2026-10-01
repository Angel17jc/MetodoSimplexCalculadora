# Simplex Paso a Paso

Calculadora web del **método simplex** (simplex normal y **Dos Fases**) para **Maximizar y Minimizar**, que muestra **cada operación interna** una por una: la fila Z, la variable que entra, la prueba de razón, el pivote y cada operación de Gauss-Jordan.

> Proyecto de la asignatura Investigación de Operaciones.

## Estado

| Sprint | Estado |
|---|---|
| 0 · Base | ✅ Completado |
| 1 · Simplex normal | ✅ Completado |
| 2 · Dos Fases | ⏳ Siguiente |
| 3 · Exportar e importar | Pendiente |
| 4 · Entrega | Pendiente |

El detalle de qué está hecho, quién lo hizo y cuál es el siguiente paso está en **[docs/avance.md](docs/avance.md)**.

## Avance del proyecto

*Actualizado el 2026-09-30.*

### Qué funciona hoy

1. En **Calculadora** se escribe el problema igual que en la calculadora de referencia: tamaño del modelo, Maximizar o Minimizar, función objetivo y restricciones. Cada celda acepta blanco (= 0), enteros, decimales (`0.5`) y fracciones (`3/4`), y se marca en rojo si el valor no sirve.
2. **Resolver** envía el modelo a `POST /api/v1/resolver` y abre la página **Solución**.
3. La Solución muestra un resumen (método, estado, Z y valores) y **todas las operaciones**, agrupadas en Planteamiento, Tabla inicial, Iteración 1, 2… y Resultado. Cada paso trae la tabla con la columna que entra, la fila que sale y el pivote resaltados, y un panel con la explicación, la fórmula y los valores antes, suma y después.

Se resuelve con **simplex normal**: Maximizar con restricciones ≤, y Minimizar con solo ≤ (sin Fase 1). Los cálculos usan fracciones exactas y se detectan los casos **no acotado** y **óptimos múltiples**.

**Todavía no:** los problemas con restricciones ≥ o = necesitan Dos Fases; la API responde 501 con el motivo hasta el Sprint 2.

### Por sprint

| Sprint | Qué quedó hecho | Qué falta |
|---|---|---|
| **0 · Base** ✅ | Repositorio, Docker, CI, contrato de la API (OpenAPI), `GET /ejemplos` con 7 ejemplos (incluido el del profesor), BD opcional con migraciones, proyecto React con las 4 páginas, wireframes y guía de despliegue | — |
| **1 · Simplex normal** ✅ | **Motor** (`backend/app/simplex/`): tabla inicial con Cj, Cb y base; fila Z como `0 − Z`; optimalidad para Max y Min; variable que entra con desempate por posición; prueba de razón sin ceros ni negativos; Gauss-Jordan `(1/pivote)·Rp` y `(−v)·Rp' + Ri`, también en la fila Z; comprobación `Zj − Cj`; lectura del resultado desde la matriz identidad; no acotado y óptimos múltiples. **Explicador** con textos en español y LaTeX. **API** `POST /resolver` conectada. **Frontend:** asistente de 3 pasos, `TablaSimplex` con resaltado y `PanelOperacion` con KaTeX | — |
| **2 · Dos Fases** ⏳ | — | Excesos y artificiales, Fase 1 (`Max W = −ΣA`), infactibilidad, restricciones redundantes, Fase 2, avisos de empate y degeneración, regla de Bland. En la interfaz: controles paso a paso (puntero), acordeón de iteraciones, pestañas de fase, *Ver decimales* |
| **3 · Exportar e importar** | — | Exportar e importar `.simplex.json`, PDF con todo el desarrollo, historial local, página de ejemplos y enlaces para compartir |
| **4 · Entrega** | — | Versión móvil, accesibilidad, rendimiento con 20 × 50, despliegue en el servidor de la facultad, manual y demo |

### Pruebas

| Dónde | Cantidad | Qué cubren |
|---|---|---|
| Backend (`pytest`) | 151 | Esquemas, API y motor; los casos 3, 5, 7 y 8 de [PLAN.md §16](PLAN.md#16-pruebas) se comparan con SciPy y las dos iteraciones del ejemplo del profesor con los valores de §10 |
| Frontend (`npm run test`) | 47 | Campos de fracción, formulario, tabla con resaltado, panel de operación y página Solución |
| Punta a punta (`npm run test:e2e`) | 1 | Resuelve el caso 3 desde la interfaz con la API real (x1 = 2, x2 = 6, Z = 36) |

### Siguiente paso

Empezar el Sprint 2 con `feat(simplex): agregar excesos y artificiales en la forma extendida` (lista completa en [PLAN.md](PLAN.md#sprint-2--dos-fases)).

## Tecnologías

| Parte | Tecnologías |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui, React Router, TanStack Query, Zustand, React Hook Form, Zod, KaTeX |
| Backend | Python, FastAPI, Pydantic; motor simplex propio con fracciones exactas |
| Base de datos (opcional) | PostgreSQL, SQLAlchemy, Alembic |
| Pruebas y calidad | pytest, SciPy (solo pruebas), Ruff, mypy · Vitest, Testing Library, Playwright, oxlint |
| Infraestructura | Docker Compose, Nginx, GitHub Actions |

## Ramas

| Rama | Para qué |
|---|---|
| `develop` | **Rama por defecto.** Es donde se trabaja y la más actualizada; al clonar, caes aquí. |
| `feature/…` | Trabajo diario de cada integrante, creado desde `develop`. |
| `main` | Solo despliegue. Recibe `develop` al terminar cada sprint. |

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
| API (Swagger) | <http://localhost:8000/docs> |

Los cambios en `frontend/src` y `backend/app` se recargan solos. Para detener: `docker compose down`.

## Desarrollo sin Docker

Requisitos: Python 3.11+ y Node.js 24.

### Backend

```bash
cd backend
python -m venv .venv
# Windows:        .venv\Scripts\activate
# Linux / macOS:  source .venv/bin/activate
pip install -e ".[dev,db]"
uvicorn app.main:app --reload
```

La base de datos es opcional: sin `DATABASE_URL` la API funciona igual.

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
| Prueba de punta a punta (levanta API y Vite) | `frontend/` | `npm run test:e2e` |
| Regenerar tipos de la API | `frontend/` | `npm run generar:tipos` |

`npm run test:e2e` usa el Python de `backend/.venv` (o el que indique la variable `PYTHON`); la primera vez instala el navegador con `npx playwright install chromium`.

Si cambias la API: regenera `openapi.json` y después los tipos del frontend. La integración continua falla si quedan desactualizados.

## Estructura

```
├── backend/            API FastAPI, motor simplex, migraciones y pruebas
│   ├── app/
│   │   ├── api/v1/     rutas
│   │   ├── simplex/    motor del simplex y explicador (código puro)
│   │   ├── schemas/    contrato (Pydantic)
│   │   ├── ejemplos/   problemas precargados (.simplex.json)
│   │   └── db/         modelos y sesión (opcional)
│   └── openapi.json    contrato generado
├── frontend/           React + Vite
│   ├── e2e/            pruebas de punta a punta (Playwright)
│   └── src/
│       ├── pages/      Calculadora, Solución, Historial, Ejemplos
│       ├── features/   modelo/ (asistente de 3 pasos) y solucion/ (tabla y panel)
│       ├── stores/     estado con Zustand
│       ├── components/
│       └── lib/api/    cliente y tipos generados
├── docs/               avance, algoritmo, wireframes y guía de despliegue
├── docker-compose.yml        desarrollo
└── docker-compose.prod.yml   producción
```

## Documentación

- [docs/avance.md](docs/avance.md): estado de cada paso del plan, quién lo hizo y su commit.
- [docs/algoritmo.md](docs/algoritmo.md): de dónde sale el algoritmo y en qué archivo está cada regla.
- [PLAN.md](PLAN.md): alcance, algoritmo, arquitectura, sprints y plan de commits.
- [CONTRIBUTING.md](CONTRIBUTING.md): ramas, convención de commits y revisiones.
- [docs/wireframes.md](docs/wireframes.md): bocetos de las pantallas.
- [docs/despliegue.md](docs/despliegue.md): instalación en el servidor de la facultad.
