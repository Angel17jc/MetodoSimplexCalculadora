# Instrucciones para asistentes de IA

Calculadora web del método simplex (simplex normal y Dos Fases, Max y Min) que muestra **cada operación interna** paso a paso. Backend en Python + FastAPI (`backend/`) y frontend en React + TypeScript (`frontend/`). El equipo trabaja en **español**: código, comentarios, mensajes de commit y textos de la interfaz.

## Antes de empezar

1. Lee [docs/guia-para-continuar.md](docs/guia-para-continuar.md): estado, arquitectura, decisiones y lo que falta, en orden.
2. Revisa el **Siguiente paso** de [docs/avance.md](docs/avance.md).
3. La lista de commits de cada sprint está en [PLAN.md](PLAN.md) §18. Síguela en orden.
4. Si vas a tocar la interfaz, mira antes [docs/manual.md](docs/manual.md): es lo que se le prometió a quien usa la calculadora.

## Reglas del código

- **El motor (`backend/app/simplex/`) es código puro:** no importa FastAPI ni base de datos.
- **Fracciones exactas** (`fractions.Fraction`) en todos los cálculos. Los decimales son solo una vista del frontend.
- **Los pasos son datos.** El motor crea dataclasses de `pasos.py` y el texto en español se escribe **solo** en `explicador.py`. Cada paso guarda su `tabla`.
- **La tabla es inmutable:** cada operación devuelve una copia.
- **El frontend no calcula nada:** muestra la `RespuestaResolver` de `POST /api/v1/resolver`.
- **Límite del modelo:** 6 variables × 6 restricciones (`MAX_VARIABLES` y `MAX_RESTRICCIONES`) y **9 cifras por número** escrito (`MAX_CIFRAS`), los tres en backend y frontend. El límite de cifras es de presentación: el motor usa fracciones exactas y no tiene tope, y los números que salen de él (tablas, operaciones, resultado) no se recortan.
- **Fuera de alcance:** Gran M, método gráfico, dual, sensibilidad y cuentas de usuario.
- **Si cambias un esquema de la API:**
  1. Regenera el contrato con `python -m app.scripts.exportar_openapi` (en `backend/`).
  2. Regenera los tipos del frontend con `npm run generar:tipos` (en `frontend/`).

  Si no, falla el flujo de CI «Contrato de la API».
- **Sigue el estilo de cada archivo:**
  - **Frontend:** comillas simples, sin punto y coma, unos 100 caracteres por línea.
  - **Backend:** Ruff (100 caracteres), mypy estricto y Python 3.11. No uses sintaxis 3.12+.
- **No ejecutes Prettier.** No está configurado y reformatea archivos enteros.
- **Dependencias nuevas:** cada una en su propio commit `build(...)`.

## Commits

- **Un cambio por commit,** y el proyecto debe funcionar después de cada uno.
- **Conventional Commits en español,** en imperativo y sin punto final. Ejemplo: `feat(simplex): agregar …`.
  - **Tipos:** `feat`, `fix`, `test`, `docs`, `build`, `ci`, `chore`, `refactor`, `perf`, `style`.
  - **Ámbitos:** `backend`, `frontend`, `simplex`, `explicador`, `exportacion`, `api`, `db`.
- **Pruebas:** van en su propio `test(...)` después del `feat(...)`, como en el plan, salvo que el `feat` rompa una prueba existente. En ese caso, ajústala en el mismo commit.
- **Antes de cada commit:**

  ```bash
  # backend/  (entorno virtual en backend/.venv)
  ruff check . && ruff format --check . && mypy app tests && pytest
  # frontend/
  npx tsc -b && npm run lint && npm run test && npm run build
  ```

- **Al subir trabajo:** actualiza [docs/avance.md](docs/avance.md) en un commit aparte, `docs: actualizar registro de avance`. Incluye la tabla del sprint con el responsable y el hash, el resumen, el siguiente paso y el historial.
- **Ramas:** `feature/sprint-N-tema` desde `develop`; se integra a `develop`. `main` solo recibe `develop` al cerrar un sprint.
- **No hagas** push, merge a `main` ni borres ramas sin que la persona lo pida.

## Comprobar que funciona

- **Pruebas de punta a punta:** `npm run test:e2e` (en `frontend/`) levanta la API y Vite.
- **Si hay problemas en Windows** (puertos ocupados, Playwright sin navegador), mira la §7 de la guía.
- **Valores de control:**

| Caso | Resultado esperado |
|---|---|
| Ejemplo del profesor, Max 10x1 + 15x2; x1 ≤ 400; 15x1 + 20x2 ≥ 500; 8x2 = 100 | x1 = 400, x2 = 25/2, Z = 8375/2 |
| El mismo ejemplo con Min | x1 = 50/3, x2 = 25/2, Z = 2125/6 |
