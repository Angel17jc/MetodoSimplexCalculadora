# Registro de avance

Estado real del proyecto, para que todo el equipo sepa qué está hecho, qué falta y quién sigue. El orden de los commits de cada sprint está en [PLAN.md](../PLAN.md#plan-de-commits).

**Última actualización:** 2026-10-07

## Resumen

| Sprint | Estado | Rama |
|---|---|---|
| 0 · Base | ✅ Completado (2026-09-13) | `main` |
| 1 · Simplex normal | ✅ Completado (2026-09-30): motor 33 de 33, frontend 15 de 15 | En `develop` (falta pasarlo a `main`) |
| 2 · Dos Fases | 🔄 En curso: motor 12 de 19, `/resolver` ya resuelve Dos Fases; frontend 0 de 13 | `feature/sprint-2-dos-fases` |
| 3 · Exportar e importar | ⬜ Pendiente | — |
| 4 · Entrega | ⬜ Pendiente | — |

**Pruebas:** backend 193 ✅ · frontend 50 ✅ · punta a punta (Playwright) 1 ✅

**Siguiente paso:** avisos del motor (`feat(simplex): avisar minimización sin variables artificiales`, empates, degeneración y Bland) y después el frontend del Sprint 2 (controles del paso a paso)

---

## Sprint 0 · Base — ✅ Completado

- **Responsable:** Angel17jc
- **Fechas:** 2026-09-12 → 2026-09-13
- **Commits:** 62 (5 de repositorio + 56 del sprint + 1 corrección de CI), en `main`

Qué quedó listo:

- Backend FastAPI con todo el contrato de la API. Funcionan `/health` y `/ejemplos` (7 ejemplos, incluido el del profesor en Max y Min). `/resolver`, `/importar`, `/exportar/pdf` y `/problemas` responden 501 hasta su sprint.
- Base de datos opcional (PostgreSQL + SQLAlchemy + Alembic) con la migración inicial.
- Frontend React + Vite + Tailwind + shadcn/ui con las 4 páginas vacías, cliente de la API con tipos generados e indicador de conexión.
- `docker compose up` levanta todo; `docker-compose.prod.yml` sirve el frontend con Nginx.
- GitHub Actions: Backend, Frontend y Contrato de la API, en verde.
- Documentación: README, CONTRIBUTING, wireframes y guía de despliegue.

Diferencias con el plan: ver *Notas de la ejecución del Sprint 0* en [PLAN.md](../PLAN.md#plan-de-commits).

---

## Sprint 1 · Simplex normal — ✅ Completado

### Motor (`backend/app/simplex/`)

| # | Commit del plan | Estado | Responsable | Commit |
|---|---|---|---|---|
| 1 | `feat(simplex): agregar formateo de fracciones para mostrar` | ✅ | Yeiker-Lopez | `1fffca7` |
| — | `test(simplex): probar formateo de fracciones` *(extra)* | ✅ | Yeiker-Lopez | `b0eec67` |
| 2 | `feat(simplex): agregar modelo inmutable de tabla simplex` | ✅ | Yeiker-Lopez | `754430c` |
| 3 | `test(simplex): probar creación y copia de la tabla` | ✅ | Yeiker-Lopez | `c3e1cb8` |
| 4 | `feat(simplex): normalizar restricciones con lado derecho negativo` | ✅ | Yeiker-Lopez | `f26aac0` |
| 5 | `test(simplex): probar normalización de lado derecho negativo` | ✅ | Yeiker-Lopez | `9e3a9c7` |
| 6 | `feat(simplex): clasificar problema como simplex normal o extendido` | ✅ | Yeiker-Lopez | `6adf10c` |
| 7 | `test(simplex): probar clasificación del problema` | ✅ | Yeiker-Lopez | `97b3dc4` |
| 8 | `feat(simplex): construir forma extendida con holguras` | ✅ | Yeiker-Lopez | `ae6c25a` |
| 9 | `test(simplex): probar forma extendida con holguras` | ✅ | Yeiker-Lopez | `d9e1b63` |
| 10 | `feat(simplex): construir tabla inicial con Cj, Cb y base` | ✅ | Yeiker-Lopez | `df9e566` |
| 11 | `feat(simplex): calcular fila Z inicial como 0 − Z` | ✅ | Yeiker-Lopez | `21d644a` |
| 12 | `test(simplex): probar tabla inicial y fila Z` | ✅ | Yeiker-Lopez | `00ad245` |
| 13 | `feat(simplex): agregar prueba de optimalidad para maximizar y minimizar` | ✅ | Yeiker-Lopez | `753d523` |
| 14 | `test(simplex): probar prueba de optimalidad` | ✅ | Yeiker-Lopez | `5f55b01` |
| 15 | `feat(simplex): elegir variable que entra con desempate por posición` | ✅ | Yeiker-Lopez | `ac6504b` |
| 16 | `test(simplex): probar elección de variable que entra` | ✅ | Yeiker-Lopez | `0702c55` |
| 17 | `feat(simplex): agregar prueba de razón mínima excluyendo ceros y negativos` | ✅ | Yeiker-Lopez | `ff48f63` |
| 18 | `test(simplex): probar prueba de razón mínima` | ✅ | Yeiker-Lopez | `6c9d0d9` |
| 19 | `feat(simplex): detectar problema no acotado` | ✅ | Yeiker-Lopez | `b9fbc55` |
| 20 | `feat(simplex): agregar operación de fila pivote (1/pivote)·R` | ✅ | Yeiker-Lopez | `4603b21` |
| 21 | `feat(simplex): agregar operación de fila (−v)·Rp' + Ri` | ✅ | Yeiker-Lopez | `557aa64` |
| 22 | `feat(simplex): actualizar fila Z con operación de fila` | ✅ | Yeiker-Lopez | `0e1e50b` |
| 23 | `test(simplex): probar operaciones de Gauss-Jordan` | ✅ | Yeiker-Lopez | `c2ec072` |
| 24 | `feat(simplex): agregar comprobación Zj − Cj con Cb` | ✅ | Yeiker-Lopez | `c5f0ffc` |
| 25 | `feat(simplex): registrar pasos de cada iteración` | ✅ | Yeiker-Lopez | `c9fcd5b` |
| 26 | `feat(simplex): iterar hasta el óptimo en simplex normal` | ✅ | Yeiker-Lopez | `c022b30` |
| 27 | `feat(simplex): leer resultado desde la matriz identidad` | ✅ | Yeiker-Lopez | `87ae1f0` |
| 28 | `feat(simplex): detectar óptimos múltiples` | ✅ | Yeiker-Lopez | `89937bb` |
| 29 | `test(simplex): comparar casos 3, 5, 7 y 8 con SciPy` | ✅ | Yeiker-Lopez | `80c0d8e` |
| 30 | `feat(explicador): agregar textos de los pasos del simplex normal` | ✅ | Yeiker-Lopez | `ef915f4` |
| 31 | `test(explicador): probar textos de los pasos` | ✅ | Yeiker-Lopez | `6212453` |
| 32 | `feat(api): conectar POST /resolver con el motor` | ✅ | Yeiker-Lopez | `5f5abf8` |
| 33 | `test(api): resolver caso 3 de punta a punta` | ✅ | Yeiker-Lopez | `ca7976d` |

Commits extra del motor: `test(simplex): probar formateo de fracciones` (arriba) y la configuración de mypy para SciPy, que va dentro del paso 29.

Qué hay en el código:

| Archivo | Qué hace |
|---|---|
| `fracciones.py` | Muestra fracciones como texto (`25/2`, `−3`), LaTeX y decimales (solo para ver) |
| `tabla.py` | Tabla simplex inmutable: Cj, Cb, base, b, matriz y fila Z; cada cambio devuelve una tabla nueva |
| `normalizacion.py` | Multiplica por −1 las restricciones con lado derecho negativo (≤ ↔ ≥) *(archivo nuevo, no estaba en el plan)* |
| `clasificacion.py` | Decide simplex normal o extendido (Dos Fases) y explica por qué |
| `forma_extendida.py` | Agrega las holguras S1, S2…; por ahora solo acepta restricciones ≤ (≥ y = llegan en el Sprint 2) |
| `tabla_inicial.py` | Tabla inicial con Cj, Cb y las holguras como base; fila Z inicial como `0 − Z` |
| `reglas.py` | Prueba de optimalidad (Max y Min), variable que entra, prueba de razón, no acotado y óptimos múltiples; empates por posición |
| `operaciones.py` | Gauss-Jordan: `(1/pivote)·Rp`, `(−v)·Rp' + Ri` y la fila Z con la misma operación |
| `comprobacion.py` | Comprueba la fila Z con `Zj − Cj = Σ(Cb × columna) − Cj` y `Z = Σ(Cb × b)` |
| `pasos.py` | Registro de cada operación (un tipo por paso) y los nombres con primas: R2 → R2' → R2'' |
| `iteracion.py` | Una iteración completa, paso por paso |
| `simplex_normal.py` | Del modelo del usuario a la tabla óptima: normaliza, clasifica, arma la tabla e itera (límite de 500 iteraciones) |
| `resultado.py` | Lee el resultado desde la matriz identidad; las artificiales no se reportan |
| `explicador.py` | Convierte cada paso en el título, el texto y el LaTeX que ve el estudiante |

`POST /api/v1/resolver` ya resuelve con simplex normal (Max, y Min con solo ≤). Si el problema necesita Dos Fases responde **501** con el motivo, hasta el Sprint 2.

### Frontend (`frontend/src/`)

| # | Commit del plan | Estado | Responsable | Commit |
|---|---|---|---|---|
| 1 | `feat(frontend): agregar componente CampoFraccion` | ✅ | Yeiker-Lopez | `6c0fa74` |
| 2 | `test(frontend): probar CampoFraccion` | ✅ | Yeiker-Lopez | `bbb7a02` |
| 3 | `feat(frontend): agregar paso 1 con tamaño del modelo` | ✅ | Yeiker-Lopez | `fea82b5` |
| 4 | `feat(frontend): agregar paso 2 con objetivo` | ✅ | Yeiker-Lopez | `ddc8784` |
| 5 | `feat(frontend): agregar paso 3 con función objetivo` | ✅ | Yeiker-Lopez | `b32934f` |
| 6 | `feat(frontend): agregar restricciones con signo y lado derecho` | ✅ | Yeiker-Lopez | `5612e54` |
| 7 | `feat(frontend): agregar línea de no negatividad y botones Resolver y Limpiar` | ✅ | Yeiker-Lopez | `692ebd0` |
| 8 | `feat(frontend): validar el modelo con Zod` | ✅ | Yeiker-Lopez | `1467ef7` |
| 9 | `feat(frontend): guardar el modelo en Zustand` | ✅ | Yeiker-Lopez | `83aff25` |
| 10 | `feat(frontend): enviar el modelo a /resolver` | ✅ | Yeiker-Lopez | `78c1386` |
| 11 | `feat(frontend): agregar componente TablaSimplex` | ✅ | Yeiker-Lopez | `85509e1` |
| 12 | `feat(frontend): resaltar columna, fila y pivote` | ✅ | Yeiker-Lopez | `3d2cfb9` |
| 13 | `feat(frontend): agregar PanelOperacion con KaTeX` | ✅ | Yeiker-Lopez | `8b3c995` |
| 14 | `feat(frontend): mostrar todos los pasos en la vista Solución` | ✅ | Yeiker-Lopez | `8c7ac9b` |
| 15 | `test(frontend): resolver caso 3 desde la interfaz con Playwright` | ✅ | Yeiker-Lopez | `3435335` |

Commits extra: `style(frontend): formatear CampoFraccion y paso 1` (`8ad5851`) y `build(frontend): agregar KaTeX para las fórmulas` (`45b812a`).

Qué quedó listo:

- **Calculadora:** asistente de 3 pasos con la distribución de la referencia (tamaño, objetivo y modelo). `CampoFraccion` acepta blanco (= 0), enteros, decimales y fracciones y marca la celda si el valor no sirve. Validación con Zod, modelo guardado en Zustand (se conserva al volver a *Generar Modelo* con otro tamaño) y envío a `/resolver`.
- **Solución:** resumen (método, estado, Z y valores) y **todos los pasos** agrupados en Planteamiento, Tabla inicial, Iteración 1, 2… y Resultado. Cada paso muestra `TablaSimplex` con la columna, la fila y el pivote resaltados (el pivote con recuadro y negrita) y `PanelOperacion` con el texto, la fórmula en KaTeX, la prueba de razón y la operación valor por valor.
- **Prueba de punta a punta:** `npm run test:e2e` levanta la API y Vite y resuelve el caso 3 desde la interfaz (necesita `backend/.venv` o la variable `PYTHON`, y `npx playwright install chromium` la primera vez). No está en GitHub Actions todavía.

### Pendiente del equipo

- [ ] Meter el ejemplo del profesor (Max y Min) en la calculadora de referencia y guardar sus tablas para las pruebas.
- [ ] Pedir a la facultad los datos del servidor (lista en [despliegue.md](despliegue.md#0-antes-de-empezar-datos-que-hay-que-pedir-a-la-facultad)).

---

## Sprint 2 · Dos Fases — 🔄 En curso

Rama `feature/sprint-2-dos-fases`, creada desde `develop`.

### Motor (`backend/app/simplex/`)

| # | Commit del plan | Estado | Responsable | Commit |
|---|---|---|---|---|
| 1 | `feat(simplex): agregar excesos y artificiales en la forma extendida` | ✅ | AntonioMedranda10 | `8134b71` |
| 2 | `test(simplex): probar forma extendida con ≥ y =` | ✅ | AntonioMedranda10 | `5786c14` |
| 3 | `feat(simplex): construir Fase 1 con Max W = −ΣA` | ✅ | AntonioMedranda10 | `8458db8` |
| 4 | `feat(simplex): preparar fila W anulando artificiales básicas` | ✅ | AntonioMedranda10 | `104d085` |
| 5 | `test(simplex): probar tabla inicial de Fase 1 del ejemplo del profesor` | ✅ | AntonioMedranda10 | `d3d2f5d` |
| — | `refactor(simplex): mover el límite de iteraciones a iteracion.py` *(extra)* | ✅ | AntonioMedranda10 | `5f5cc65` |
| 6 | `feat(simplex): detectar infactibilidad al final de la Fase 1` | ✅ | AntonioMedranda10 | `f98a56b` |
| — | `test(simplex): probar fin de la Fase 1 factible e infactible` *(extra)* | ✅ | AntonioMedranda10 | `a900843` |
| — | `refactor(simplex): separar el pivoteo de la iteración` *(extra)* | ✅ | AntonioMedranda10 | `b5a3bc5` |
| 7 | `feat(simplex): sacar artificiales básicas con valor cero` | ✅ | AntonioMedranda10 | `181e75f` |
| 8 | `feat(simplex): eliminar restricciones redundantes` | ✅ | AntonioMedranda10 | `1f0be22` |
| — | `test(simplex): probar artificiales en cero y restricciones redundantes` *(extra)* | ✅ | AntonioMedranda10 | `cac2179` |
| 9 | `feat(simplex): eliminar columnas artificiales al pasar a Fase 2` | ✅ | AntonioMedranda10 | `cf71549` |
| 10 | `feat(simplex): preparar fila Z de Fase 2 con Cj originales` | ✅ | AntonioMedranda10 | `ac82ace` |
| — | `feat(explicador): explicar forma extendida con excesos y artificiales` *(extra)* | ✅ | AntonioMedranda10 | `234e102` |
| — | `refactor(simplex): separar el ciclo de iteraciones del simplex normal` *(extra)* | ✅ | AntonioMedranda10 | `35b6e79` |
| — | `feat(simplex): resolver con Dos Fases de punta a punta` *(extra)* | ✅ | AntonioMedranda10 | `a751d05` |
| 11 | `feat(simplex): avisar minimización sin variables artificiales` | ⬜ | | |
| 12 | `feat(simplex): avisar empates y alternativas` | ⬜ | | |
| 13 | `feat(simplex): avisar solución degenerada` | ⬜ | | |
| 14 | `feat(simplex): detectar ciclos y cambiar a regla de Bland` | ⬜ | | |
| 15 | `test(simplex): comparar ejemplo del profesor Max con la referencia` | ⬜ | | |
| 16 | `test(simplex): probar ejemplo del profesor Min y variante 2b` (también Max) | ✅ | AntonioMedranda10 | `4d0d055` |
| 17 | `test(simplex): probar casos 4, 6, 9, 10 y 11` (el 12 va con los avisos de empate) | 🔄 | AntonioMedranda10 | `99bb74d` |
| 18 | `test(simplex): medir rendimiento con 5 × 5 y 6 × 6` | ⬜ | | |
| 19 | `feat(explicador): agregar textos de Fase 1, transición y casos especiales` | ✅ | AntonioMedranda10 | `df982f0` |
| — | `feat(api): resolver problemas con Dos Fases en POST /resolver` *(extra)* | ✅ | AntonioMedranda10 | `9b15018` |

Qué hay en el código:

| Archivo | Qué hace |
|---|---|
| `forma_extendida.py` | ≤ suma S; ≥ resta S y suma A; = suma A. Columnas en orden x…, S…, A…; las S se numeran entre las filas ≤ y ≥ y las A entre las ≥ y = (caso 4: R3 ≤ recibe S2). `base` da la básica inicial de cada fila |
| `tabla_inicial.py` | Usa `forma.base` (holgura o artificial) en lugar de solo holguras |
| `dos_fases.py` *(nuevo)* | Tabla de Fase 1 con Cj = −1 en las A; fila W como `0 − W` y `W' = −1·Ri + W` por cada artificial básica; iteración con la regla de maximizar; W = 0 → factible, W < 0 → infactible. Saca las artificiales básicas en 0 (pivote negativo permitido solo si b = 0), elimina filas redundantes y columnas A, pone los Cj originales y rehace la fila Z. `resolver_dos_fases` une todo y marca cada paso con su fase |
| `iteracion.py` | `pivotear` separado de la iteración; no opera la fila Z si ya tiene 0 en la columna |
| `simplex_normal.py` | `iterar_hasta_el_fin` separado para que la Fase 2 lo reutilice |
| `tabla.py` | `sin_fila` (restricción redundante) y `sin_columnas` (artificiales) |
| `pasos.py` | Pasos nuevos: `PasoAnularBasica`, `PasoSacarArtificial`, `PasoFilaRedundante`, `PasoFinFase1`, `PasoInicioFase2`; `fase` en cada paso; los nombres de las filas se conservan al eliminar una |

Verificado con el ejemplo del profesor: fila W `[−15, −28, 0, 1, 0, 0 | −600]`, sale A2 y luego A1, y la Fase 1 termina con W = 0, x1 = 50/3, x2 = 25/2 y S1 = 1150/3, igual que en [PLAN.md §10](../PLAN.md#10-ejemplo-del-profesor-resuelto). El caso 6 termina con W = −2 (infactible).

Resultados verificados (y comparados con SciPy): caso 1 Max x1 = 400, x2 = 25/2, Z = 8375/2; caso 2 Min x1 = 50/3, Z = 2125/6; caso 2b x1 = 100/3, Z = 3125/6; caso 4 x1 = 2/5, x2 = 9/5, Z = 17/5; caso 6 infactible; caso 10 (b negativo) y caso 11 (restricción repetida eliminada).

`POST /resolver` ya resuelve con Dos Fases cuando hay restricciones ≥ o =. Verificado desde la interfaz con el ejemplo del profesor: en Max da Z = 8375/2 en 47 pasos y en Min Z = 2125/6 en 37 pasos.

### Frontend

Pendiente: 0 de 13 commits del plan.

Extra: `feat(frontend): agrupar los pasos por fase en la vista Solución` (AntonioMedranda10, `5a84167`): los grupos se llaman «Fase 1 · Iteración 2», «Fase 1 · Conclusión», «Fase 2 · Tabla inicial»…

### Límite del modelo

Decisión del equipo (2026-10-06): el modelo acepta **hasta 6 variables y 6 restricciones** (antes 20 × 50, como la referencia).

| Commit | Responsable | Hash |
|---|---|---|
| `feat(backend): limitar el modelo a 6 variables y 6 restricciones` | AntonioMedranda10 | `6982627` |
| `feat(frontend): limitar el paso 1 a 6 variables y 6 restricciones` | AntonioMedranda10 | `56cb6cc` |
| `docs: cambiar el límite del modelo a 6 variables y 6 restricciones` | AntonioMedranda10 | `48bb989` |

### Por confirmar con el profesor

- [ ] Que la numeración de holguras y artificiales (S y A en orden, cada una con su propio contador) sea la misma que usa la calculadora de referencia.

---

## Historial

| Fecha | Quién | Qué |
|---|---|---|
| 2026-10-07 | AntonioMedranda10 | Límite del modelo a 6 × 6; textos del explicador para Dos Fases; `POST /resolver` resuelve Dos Fases; vista Solución agrupada por fase |
| 2026-10-06 | AntonioMedranda10 | Motor de Dos Fases completo: artificiales en 0, filas redundantes, paso a la Fase 2 y `resolver_dos_fases`; casos 1, 2, 2b, 4, 6, 9, 10 y 11 probados |
| 2026-10-06 | AntonioMedranda10 | Sprint 2 iniciado en `feature/sprint-2-dos-fases`: forma extendida con ≥ y =, tabla y fila W de la Fase 1, fin de la Fase 1 (factible o infactible) |
| 2026-09-30 | Yeiker-Lopez | Sprint 1 completado en `feature/sprint-1-simplex-normal`: motor (pasos 10–33), explicador, `POST /resolver` y frontend (15 commits); caso 3 de punta a punta con Playwright |
| 2026-09-30 | Angel17jc | `develop` pasó a ser la rama por defecto del repositorio; `main` queda solo para despliegue |
| 2026-09-30 | Angel17jc | Documentó el origen del algoritmo para la sustentación ([algoritmo.md](algoritmo.md)) |
| 2026-09-21 | Angel17jc | Revisó e integró el avance del motor de Yeiker-Lopez; creó este registro |
| 2026-09-15 | Yeiker-Lopez | Motor del Sprint 1: fracciones, tabla, normalización, clasificación y forma extendida (10 commits en `develop`) |
| 2026-09-13 | Angel17jc | Sprint 0 completado y subido a `main`; CI en verde |
| 2026-09-12 | Angel17jc | Plan del proyecto y plan de commits |

---

## Cómo actualizar este registro

Cada vez que subas commits a `develop` o `main`:

1. Marca con ✅ los pasos del plan que terminaste y pon tu usuario y el hash corto del commit (`git log --oneline`).
2. Actualiza el **Resumen**: estado del sprint, número de pruebas y **Siguiente paso**.
3. Agrega una línea al **Historial**.
4. Cambia la fecha de **Última actualización**.
5. Súbelo en su propio commit: `docs: actualizar registro de avance`.
