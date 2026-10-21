# Simplex Paso a Paso

Calculadora web del **método simplex** (simplex normal y **Dos Fases**) para **Maximizar y Minimizar**, que muestra **cada operación interna** una por una: la fila Z, la variable que entra, la prueba de razón, el pivote y cada operación de Gauss-Jordan.

> Proyecto de la asignatura Gestión de Proyectos de Software.

**En línea:** <https://metodo-simplex-calculadora.vercel.app> · desplegado en Vercel desde `main`, con base de datos en Neon (guardar y compartir por enlace activados).

## Estado

| Sprint | Estado |
|---|---|
| 0 · Base | ✅ Completado |
| 1 · Simplex normal | ✅ Completado |
| 2 · Dos Fases | 🔄 Casi completo (falta comparar con la calculadora de referencia) |
| 3 · Exportar e importar | ✅ Completado |
| 4 · Entrega | ⏳ Siguiente |

¿Vas a continuar el proyecto? Empieza por **[docs/guia-para-continuar.md](docs/guia-para-continuar.md)**. El detalle de cada paso, quién lo hizo y su commit está en **[docs/avance.md](docs/avance.md)**.

## Avance del proyecto

*Actualizado el 2026-10-07.*

### Qué funciona hoy

1. En **Calculadora** se escribe el problema igual que en la calculadora de referencia: tamaño del modelo (hasta 6 variables y 6 restricciones), Maximizar o Minimizar, función objetivo y restricciones con ≤, ≥ o =.
   - Cada celda acepta blanco (= 0), enteros, decimales (`0.5`) y fracciones (`3/4`), y se marca en rojo si el valor no sirve.
   - Avisa qué restricciones usarán variable artificial.
2. **Resolver** envía el modelo a `POST /api/v1/resolver` y abre la página **Solución**.
3. La Solución muestra un resumen (método, estado, Z y valores) y el desarrollo en dos modos:
   - **Paso a paso** (por defecto): una operación a la vez, con la tabla resaltada y su explicación.
     - Controles: Inicio, Anterior, Siguiente, Siguiente iteración, Reproducir con velocidad, y teclas ← →.
     - Registro de la iteración, grupos plegados y pestañas Fase 1 / Fase 2.
   - **Ver todo:** todas las operaciones seguidas, agrupadas por fase e iteración.
   - **Ver decimales** cambia la vista; los cálculos siempre usan fracciones exactas.

**Métodos:**

- **Simplex normal:** si todas las restricciones son ≤.
- **Dos Fases:** si hay alguna ≥ o = (Fase 1 con `Max W = −ΣA`).

**Casos que detecta y explica:** óptimo, óptimos múltiples, no acotado, infactible, restricción redundante, artificial básica en 0, solución degenerada y ciclos (regla de Bland).

### Por sprint

| Sprint | Qué quedó hecho | Qué falta |
|---|---|---|
| **0 · Base** ✅ | Repositorio, Docker, CI, contrato de la API (OpenAPI), `GET /ejemplos` con 7 ejemplos (incluido el del profesor), BD opcional con migraciones, proyecto React con las 4 páginas, wireframes y guía de despliegue | — |
| **1 · Simplex normal** ✅ | **Motor** (`backend/app/simplex/`): tabla inicial, fila Z `0 − Z`, optimalidad Max/Min, prueba de razón, Gauss-Jordan `(1/pivote)·Rp` y `(−v)·Rp' + Ri`, comprobación `Zj − Cj`, lectura del resultado, no acotado y óptimos múltiples. **Explicador** en español con LaTeX. **API** `POST /resolver`. **Frontend:** asistente de 3 pasos, `TablaSimplex` y `PanelOperacion` | — |
| **2 · Dos Fases** 🔄 | **Motor:** excesos y artificiales, Fase 1, infactibilidad, artificiales en 0, restricciones redundantes, Fase 2, avisos (tabla inicial óptima, empates, degeneración) y regla de Bland. `/resolver` resuelve Dos Fases. **Frontend:** modo paso a paso completo, acordeón, pestañas de fase, *Ver decimales*, aviso de artificiales | Comparar el ejemplo del profesor tabla por tabla con la calculadora de referencia |
| **3 · Exportar e importar** | — | Exportar e importar `.simplex.json`, PDF con todo el desarrollo, historial local, página de ejemplos y enlaces para compartir |
| **4 · Entrega** | — | Versión móvil, accesibilidad, despliegue en el servidor de la facultad, manual y demo |

### Pruebas

| Dónde | Cantidad | Qué cubren |
|---|---|---|
| Backend (`pytest`) | 245 | Esquemas, API, motor y explicador. Los casos 1–12 de [PLAN.md §16](PLAN.md#16-pruebas) se comparan con SciPy, más 40 problemas aleatorios de 5 × 5 y 6 × 6 (cada uno en menos de 1 s) y el ejemplo de Beale (ciclos) |
| Frontend (`npm run test`) | 74 | Formulario y avisos, tabla, panel, modo paso a paso (controles, reproducción, teclado, registro, acordeón, pestañas, decimales) |
| Punta a punta (`npm run test:e2e`) | 2 | Caso 3 y el ejemplo del profesor paso a paso, desde la interfaz con la API real |

### Siguiente paso

1. Copiar las tablas de la calculadora de referencia para el ejemplo del profesor y cerrar el Sprint 2.
2. Empezar el Sprint 3. La lista de commits está en [PLAN.md](PLAN.md#sprint-3--exportar-e-importar) y lo que ya existe, en la [guía](docs/guia-para-continuar.md#62-sprint-3--exportar-e-importar).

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
| API (Swagger) | <http://localhost:8000/api/v1/docs> |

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

`npm run test:e2e` usa el Python de `backend/.venv` (o el que indique la variable `PYTHON`); la primera vez instala el navegador con `npx playwright install chromium`. Si los puertos 8000 o 5173 están ocupados, cámbialos con `PUERTO_API` y `PUERTO_WEB`.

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
│       ├── features/   modelo/ (asistente de 3 pasos) y solucion/ (paso a paso, tabla y panel)
│       ├── stores/     estado con Zustand
│       ├── components/
│       └── lib/api/    cliente y tipos generados
├── docs/               avance, algoritmo, wireframes y guía de despliegue
├── docker-compose.yml        desarrollo
└── docker-compose.prod.yml   producción
```

## Documentación

- [docs/guia-para-continuar.md](docs/guia-para-continuar.md): **para retomar el proyecto**: estado, arquitectura, decisiones y lo que falta.
- [AGENTS.md](AGENTS.md): reglas del repositorio para asistentes de IA (Claude Code lo lee desde `CLAUDE.md`).
- [docs/avance.md](docs/avance.md): estado de cada paso del plan, quién lo hizo y su commit.
- [docs/algoritmo.md](docs/algoritmo.md): de dónde sale el algoritmo y en qué archivo está cada regla.
- [PLAN.md](PLAN.md): alcance, algoritmo, arquitectura, sprints y plan de commits.
- [CONTRIBUTING.md](CONTRIBUTING.md): ramas, convención de commits y revisiones.
- [docs/wireframes.md](docs/wireframes.md): bocetos de las pantallas.
- [docs/despliegue-vercel.md](docs/despliegue-vercel.md): publicar la app en internet con Vercel y Neon (gratis). **Es el despliegue que está en uso.**
- [docs/despliegue-render.md](docs/despliegue-render.md): alternativa con Render (Docker) y Neon.
- [docs/despliegue.md](docs/despliegue.md): instalación con Docker en el servidor de la facultad.
