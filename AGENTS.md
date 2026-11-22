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
- **La tabla va como la pidió el profesor y no se cambia sin él:** columnas `Base · Cb · b(X₀) · variables`, y las holguras y excesos se llaman **H** (la misma letra para la holgura de `≤` y el exceso de `≥`).
- **Cada validación de entrada va en los dos lados:** backend y frontend. La del backend manda, porque a la API se llega sin pasar por la pantalla; la del frontend avisa antes de enviar. Hoy son tres: nada de letras, nada de modelos con todo en cero y hasta 9 cifras por número.
- **Límite del modelo:** 6 variables × 6 restricciones (`MAX_VARIABLES` y `MAX_RESTRICCIONES`) y **9 cifras por número** escrito (`MAX_CIFRAS`), los tres en backend y frontend. El límite de cifras es de presentación: el motor usa fracciones exactas y no tiene tope, y los números que salen de él (tablas, operaciones, resultado) no se recortan.
- **Los números que salen del motor son enormes de verdad.** Con 6×6 y fracciones de 9 cifras se han visto numeradores de 633 cifras. En el frontend eso **no se puede convertir con `Number()`** (por encima de 308 cifras es `Infinity` y la pantalla decía «NaN»): la vista decimal va con `BigInt` en `features/modelo/fraccion.ts`.
- **Afirmar algo de más también es un error.** «Óptimos múltiples» solo se anuncia cuando al entrar esa columna la solución **se mueve** (razón mínima > 0, o columna sin valores positivos). Con la tabla degenerada entra valiendo 0 y es el mismo punto con otra base: ahí no se dice nada.
- **Un enlace compartido no guarda el desarrollo si pasa de `LIMITE_DESARROLLO_BYTES`:** se guarda el problema y se vuelve a resolver al abrirlo. Un 6×6 puede ocupar más de 1 MB por fila y llenaría el plan gratuito.
- **Lo que mide la calculadora se dice en `/privacidad`.** Las visitas se cuentan con Vercel Web
  Analytics, sin cookies y sin identificar a nadie, y el identificador de un enlace compartido se
  enmascara en `lib/analitica.ts` antes de salir del navegador. Si agregas algo que mida o guarde
  datos de quien usa la calculadora, escríbelo en esa página: es lo que se le prometió.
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
- **Ramas:** `feature/sprint-N-tema` desde `develop`. Se integra con **Pull Request y `gh pr merge <n> --rebase`**, para que `develop` quede lineal y sin commits de merge.
- **Publicar es otra decisión.** `main` recibe `develop` con `--ff-only`, y **solo cuando la persona lo pide**. Las dos ramas quedan en el mismo commit.
- **No borres ramas** sin que la persona lo pida.

## Comprobar que funciona

- **Pruebas de punta a punta:** `npm run test:e2e` (en `frontend/`) levanta la API y Vite. Si los puertos 8000 o 5173 están ocupados: `PUERTO_API=8010 PUERTO_WEB=5180 npm run test:e2e`.
- **No levantes el backend con `uvicorn --reload` en Windows:** el proceso hijo del recargador puede arrancar con el Python global —que tiene otra copia del paquete instalada— y servir código viejo. Levántalo sin `--reload` y **reinícialo a mano** cada vez que cambies el backend, o creerás que tu cambio no hizo nada.
- **En Windows, corre `npm run test` desde PowerShell, no desde Git Bash.** Con la unidad en
  minúscula (`c:\`) Vite carga dos copias de `vitest` y **los 24 archivos fallan a la vez** con
  «Vitest failed to find the current suite»; no está roto nada. Solo pasa con las pruebas del
  frontend (`jsdom` + `setupFiles`): `tsc`, `lint` y `build` van bien en los dos shells.
- **Si hay otros problemas en Windows** (Playwright sin navegador, CRLF, mypy), mira la §7 de la guía.
- **Vercel rechaza el despliegue** si el último commit de `main` lo firma alguien sin acceso al proyecto: hoy solo Angel17jc lo tiene.
- **Valores de control:**

| Caso | Resultado esperado |
|---|---|
| Ejemplo del profesor, Max 10x1 + 15x2; x1 ≤ 400; 15x1 + 20x2 ≥ 500; 8x2 = 100 | x1 = 400, x2 = 25/2, Z = 8375/2 |
| El mismo ejemplo con Min | x1 = 50/3, x2 = 25/2, Z = 2125/6 |
