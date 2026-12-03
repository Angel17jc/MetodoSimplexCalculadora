# Registro de avance

Estado real del proyecto, para que todo el equipo sepa qué está hecho, qué falta y quién sigue. El orden de los commits de cada sprint está en [PLAN.md](../PLAN.md#plan-de-commits).

¿Vas a retomar el trabajo? Lee primero la [guía para continuar](guia-para-continuar.md).

**Última actualización:** 2026-12-03 (cerrados los avisos de seguridad del CLI de `shadcn`; Nosotros atribuye el plan del proyecto a quien lo escribió; acta del proyecto completada)

## Resumen

| Sprint | Estado | Rama |
|---|---|---|
| 0 · Base | ✅ Completado (2026-09-13) | `main` |
| 1 · Simplex normal | ✅ Completado (2026-09-30): motor 33 de 33, frontend 15 de 15 | `develop` y `main` |
| 2 · Dos Fases | ✅ Completado (2026-10-13): motor 19 de 19, frontend 13 de 13 | `develop` y `main` |
| 3 · Exportar e importar | ✅ Completado (2026-10-07): 20 de 20 | `develop` |
| 4 · Entrega | ✅ Completado (2026-11-01): rediseño, revisión del profesor, validaciones, PDF, documentación, guion de la demo y `v1.0.0` | `develop` y `main` |

**Pruebas:** backend 310 ✅ · frontend 196 ✅ · punta a punta (Playwright) 5 ✅

**En línea:** <https://metodo-simplex-calculadora.vercel.app> · Vercel (rama `main`) + Neon · todo funcionando, incluido *Compartir enlace*

**Siguiente paso:** `main` y `develop` están en el mismo commit y todo está publicado y verificado contra el sitio real. Lo que queda: revisar y firmar el acta del proyecto (ya completada, fuera del repositorio) y ensayar la demo con el guion de [demo.md](demo.md). Lo opcional de código está en la §6.2 de la [guía](guia-para-continuar.md)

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
| 11 | `feat(simplex): avisar minimización sin variables artificiales` → hecho como `feat(explicador): avisar cuando la tabla inicial ya es óptima` (el aviso de la clasificación ya existía) | ✅ | AntonioMedranda10 | `4aa3447` |
| 12 | `feat(simplex): avisar empates y alternativas` → `feat(explicador): avisar empates con la fila de cada fase` (los avisos existían desde el Sprint 1) | ✅ | AntonioMedranda10 | `ea6fe4b` |
| 13 | `feat(simplex): avisar solución degenerada` → `feat(explicador): avisar solución degenerada` | ✅ | AntonioMedranda10 | `9d4551a` |
| 14 | `feat(simplex): detectar ciclos y cambiar a regla de Bland` | ✅ | AntonioMedranda10 | `33caa4b` |
| — | `test(simplex): probar regla de Bland con el ejemplo de Beale` *(extra)* | ✅ | AntonioMedranda10 | `b273377` |
| 15 | `test(simplex): comparar ejemplo del profesor Max con la referencia` | ⏳ Falta que el equipo copie las tablas de la referencia | | |
| 16 | `test(simplex): probar ejemplo del profesor Min y variante 2b` (también Max) | ✅ | AntonioMedranda10 | `4d0d055` |
| 17 | `test(simplex): probar casos 4, 6, 9, 10 y 11` + `test(simplex): probar caso 12 con empates en entrada y salida` | ✅ | AntonioMedranda10 | `99bb74d`, `89c1f3a` |
| 18 | `test(simplex): medir rendimiento con 5 × 5 y 6 × 6` (40 problemas aleatorios contra SciPy, el más lento 0,02 s) | ✅ | AntonioMedranda10 | `445f717` |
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

| # | Commit del plan | Estado | Responsable | Commit |
|---|---|---|---|---|
| 1 | `feat(frontend): guardar el puntero del paso a paso en Zustand` | ✅ | AntonioMedranda10 | `97f339c` |
| 2 | `feat(frontend): agregar controles inicio, anterior y siguiente` (modos «Paso a paso» y «Ver todo») | ✅ | AntonioMedranda10 | `a8a0358` |
| 3 | `feat(frontend): saltar a la siguiente iteración` | ✅ | AntonioMedranda10 | `30b8d65` |
| 4 | `feat(frontend): agregar reproducción automática con velocidad` | ✅ | AntonioMedranda10 | `903f555` |
| 5 | `feat(frontend): agregar atajos de teclado ← y →` | ✅ | AntonioMedranda10 | `9667d04` |
| 6 | `feat(frontend): agregar registro en cascada de la iteración` | ✅ | AntonioMedranda10 | `67f5fff` |
| 7 | `feat(frontend): plegar iteraciones anteriores en acordeón` | ✅ | AntonioMedranda10 | `aea8336` |
| 8 | `feat(frontend): agregar pestañas Fase 1 y Fase 2` | ✅ | AntonioMedranda10 | `592f3d6` |
| 9 | `feat(frontend): agregar resumen de la solución` | ✅ Ya existía desde el Sprint 1 (`ResumenSolucion`) | Yeiker-Lopez | `8c7ac9b` |
| 10 | `feat(frontend): animar celdas que cambian con Motion` → con animación CSS, sin dependencias nuevas | ✅ | AntonioMedranda10 | `54aa735` |
| 11 | `feat(frontend): agregar botón Ver decimales` | ✅ | AntonioMedranda10 | `80f9ca0` |
| 12 | `feat(frontend): avisar variable artificial al elegir ≥ o =` | ✅ | AntonioMedranda10 | `282c0d9` |
| 13 | `test(frontend): recorrer el ejemplo del profesor paso a paso con Playwright` | ✅ | AntonioMedranda10 | `e97a555` |

Qué quedó listo:

- **Modo paso a paso** (por defecto): una operación a la vez con su tabla; controles Inicio, Anterior, Siguiente, Siguiente iteración, Reproducir/Pausar (0.5x, 1x, 2x) y atajos ← →. Debajo del panel, el registro de la iteración (✓ hechas, ● actual). Los demás grupos quedan plegados y llevan a cualquier paso. Pestañas Fase 1 y Fase 2 en Dos Fases. Las celdas que cambian destellan.
- **Ver todo:** la lista completa de antes, agrupada por fase.
- **Ver decimales:** tablas, operaciones y resumen con hasta 4 decimales; los cálculos siguen en fracciones.
- **Calculadora:** aviso de variable artificial en ≥ y =, y del cambio de signo cuando el lado derecho es negativo.
- **Playwright:** `e2e/profesor.spec.ts` recorre el ejemplo del profesor. Las dos pruebas pasan en Chrome; todavía no corren en GitHub Actions.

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

## Sprint 3 · Exportar e importar — ✅ Completado

Rama `feature/sprint-3-exportar-importar`, integrada en `develop`.

### Archivo .simplex.json y PDF

| # | Commit del plan | Estado | Responsable |
|---|---|---|---|
| — | `refactor(api): extraer el servicio que resuelve un problema` *(extra: lo comparten /resolver e /importar)* | ✅ | Angel17jc |
| 1 | `feat(exportacion): serializar la solución a .simplex.json` + su prueba | ✅ | Angel17jc |
| — | `feat(api): agregar POST /exportar/json con el archivo listo para descargar` + su prueba *(extra)* | ✅ | Angel17jc |
| 2 | `feat(api): agregar POST /importar que valida y vuelve a resolver` | ✅ | Angel17jc |
| 3 | `test(api): probar importación válida e inválida` | ✅ | Angel17jc |
| — | `build(backend): agregar ReportLab para generar el PDF` | ✅ | Angel17jc |
| 4 | `feat(exportacion): generar encabezado y modelo del PDF` | ✅ | Angel17jc |
| 5 | `feat(exportacion): dibujar tablas con pivote marcado en el PDF` | ✅ | Angel17jc |
| 6 | `feat(exportacion): escribir las operaciones de cada paso en el PDF` | ✅ | Angel17jc |
| 7 | `feat(exportacion): usar página horizontal para tablas anchas` | ✅ | Angel17jc |
| 8 | `feat(api): conectar POST /exportar/pdf` | ✅ | Angel17jc |
| 9 | `test(exportacion): verificar que el PDF tenga todos los pasos` | ✅ | Angel17jc |
| 13 | `feat(frontend): agregar botón Exportar JSON` | ✅ | Angel17jc |
| 14 | `feat(frontend): agregar Importar JSON` | ✅ | Angel17jc |
| 15 | `feat(frontend): agregar botón Exportar PDF` | ✅ | Angel17jc |
| 16 | `feat(frontend): guardar historial en el navegador` + `feat(frontend): mostrar el historial con abrir y quitar` | ✅ | Angel17jc |
| 17 | `feat(frontend): agregar página Ejemplos` | ✅ | Angel17jc |
| 19 | `feat(frontend): agregar vista de impresión` | ✅ | Angel17jc |
| — | `build(frontend): regenerar los tipos de la API` y `feat(frontend): agregar exportar e importar al cliente de la API` | ✅ | Angel17jc |
| — | `test(frontend): probar exportar e importar`, `probar el historial del navegador`, `probar la página Historial` y `probar la página Ejemplos` | ✅ | Angel17jc |

### Guardar y compartir por enlace

| # | Commit del plan | Estado | Responsable |
|---|---|---|---|
| 10 | `feat(db): agregar repositorio de problemas` | ✅ | Angel17jc |
| 11 | `feat(api): conectar POST /problemas y GET /problemas/{slug}` | ✅ | Angel17jc |
| 12 | `test(api): probar guardar y abrir problema por enlace` | ✅ | Angel17jc |
| — | `feat(api): informar en /health si hay base de datos` *(extra: el frontend necesita saberlo)* | ✅ | Angel17jc |
| 18 | `feat(frontend): agregar Compartir enlace cuando hay BD` | ✅ | Angel17jc |
| 20 | `test(frontend): exportar e importar con Playwright` | ✅ | Angel17jc |

Cómo quedó: *Compartir enlace* guarda el problema con su desarrollo y copia al portapapeles una dirección como `…/solucion/k7Qm2bXp`; al abrirla, la página carga el problema guardado. **El botón solo aparece si el servidor tiene base de datos**, que avisa `/health`. Sin ella todo lo demás funciona igual.

Qué hay en el código:

| Archivo | Qué hace |
|---|---|
| `app/services/resolucion.py` | `resolver_problema`: elige simplex normal o Dos Fases; lo usan `/resolver` e `/importar` |
| `app/exportacion/archivo.py` | Arma el `.simplex.json`: título a partir de la función objetivo («Max 10x1 + 15x2»), nombre de archivo sin tildes y fecha de exportación |
| `app/exportacion/pdf.py` | PDF con ReportLab: encabezado con el resultado, planteamiento, y por cada paso su texto, la fórmula en texto legible, la prueba de razón, la operación valor por valor y la tabla con el pivote recuadrado. Hoja horizontal con más de 8 columnas |
| `frontend/src/lib/descargar.ts` | Guarda el archivo que devuelve la API y lee el JSON que elige el usuario |
| `frontend/src/features/solucion/BotonesExportar.tsx` | Botones *Exportar JSON* y *Exportar PDF* en la vista Solución |
| `frontend/src/features/modelo/ImportarArchivo.tsx` | *Importar JSON* en la calculadora: carga el modelo en el formulario y abre la solución |
| `frontend/src/lib/historial.ts` | Historial en el navegador (`localStorage`): hasta 20 problemas, sin repetir, el más reciente primero |
| `frontend/src/pages/Historial.tsx` | Lista los problemas guardados con su estado y Z; *Abrir* los vuelve a resolver y *Quitar* los borra |
| `frontend/src/pages/Ejemplos.tsx` | Los 7 ejemplos de la API; *Resolver* abre la solución y *Editar datos* los lleva a la calculadora |
| `app/repositories/problemas.py` | Guarda problema, restricciones y solución; genera el slug del enlace y vuelve a armar el modelo al leerlo |
| `frontend/src/features/solucion/CompartirEnlace.tsx` | Botón *Compartir enlace*; solo aparece si `/health` dice que hay base de datos |

Decisiones:

- **El PDF lo genera el backend** (ReportLab, Python puro), así el navegador no necesita nada y el contenido es el mismo que el de la pantalla.
- **Al importar, el backend vuelve a resolver.** La solución que trae el archivo no se usa: así nadie puede alterar el desarrollo editando el JSON.
- **Las fuentes del PDF** (Helvetica) no traen ≤, ≥, − ni Σ: se escriben como `<=`, `>=`, `-` y `Suma`.

---

## Sprint 4 · Entrega — ⬜ Pendiente

Rama `feature/sprint-4-entrega`, desde `develop`. Lista completa en [PLAN.md §18](../PLAN.md#plan-de-commits).

**El despliegue ya no es parte de este sprint:** la app está en línea en <https://metodo-simplex-calculadora.vercel.app> desde el 2026-10-08.

**Integrado y publicado el 2026-10-19** ([PR #5](https://github.com/Angel17jc/MetodoSimplexCalculadora/pull/5), rebase sobre `develop` y de ahí a `main`). Comprobado antes de integrar: 124 pruebas de frontend, 284 de backend, 5 de punta a punta, `tsc`, `oxlint` y `build`; y en el navegador, que el rediseño conserva el formato que pidió el profesor (`Base | Cb | b(X0) | x1 … | H1 …`) y que el ejemplo sigue dando Z = 8375/2.

> **Ojo con Vercel:** los commits de AntonioMedranda10 **no despliegan**. Vercel responde *«Git author AntonioMedranda10 must have access to the project on Vercel to create deployments»*. Hay que invitarlo al proyecto desde Vercel → Settings → Members. Mientras tanto, el despliegue solo arranca si el último commit de `main` es de alguien con acceso.

### Identidad de la Uleam y detalles de interfaz (2026-10-19)

Rama `feature/sprint-4-identidad-uleam`, desde `develop`.

| Commit | Qué | Responsable |
|---|---|---|
| `build(frontend): agregar el logo de la Uleam` | `frontend/public/uleam.png`, recortado a 312 × 256 | Angel17jc |
| `feat(frontend): agregar los colores de la Uleam a la paleta` | Rojo `#e30614`, verde `#95c11e` y gris `#565656`, sacados del logo | Angel17jc |
| `feat(frontend): poner la identidad de la Uleam en el encabezado y el pie` | Franja de color y logo arriba; pie con universidad, ciudad, asignatura y autores con la marca de GitHub | Angel17jc |
| `feat(frontend): cambiar los avisos del navegador por una tarjeta de confirmación` | Los tres `window.confirm` | Angel17jc |
| `test(frontend): probar la tarjeta de confirmación` | | Angel17jc |
| `feat(exportacion): firmar el PDF con la universidad y los autores` | Debajo del título y en los datos del archivo | Angel17jc |
| `test(exportacion): probar que el PDF lleva la universidad y los autores` | | Angel17jc |
| `test(frontend): probar la universidad y el logo del pie` | | Angel17jc |

- **Dónde están los datos del equipo:** `frontend/src/lib/proyecto.ts` y `backend/app/proyecto.py`. Son dos listas iguales en dos lenguajes: si cambia una, cambia la otra.
- **La marca de GitHub va dibujada** en `components/IconoGitHub.tsx`: lucide 1.x ya no trae iconos de marcas.
- **La tarjeta de confirmación no usa `<dialog>`** porque jsdom no implementa `showModal()` y las pruebas no podrían abrirlo; el foco, Esc y el ciclo del tabulador se manejan en el componente.

### Límite de 9 cifras por número (2026-10-21)

Rama `feature/sprint-4-limite-cifras`. **Lo aprobó el profesor** después de que midiéramos qué
pasaba con números enormes.

| Commit | Qué | Responsable |
|---|---|---|
| `feat(backend): limitar a 9 cifras los números del problema` | `MAX_CIFRAS` y el tipo `FraccionDeEntrada` | Angel17jc |
| `feat(frontend): limitar a 9 cifras y decir en la celda qué falla` | `motivoInvalido()`, usado por la celda y por zod | Angel17jc |
| `test(backend)` y `test(frontend)` | 15 pruebas nuevas | Angel17jc |

**Por qué un límite, si el motor aguanta.** Se midió antes de decidir: con fracciones exactas,
un 6 × 6 con números de 31 cifras se resuelve en 3 ms y sin perder un decimal. Lo que se rompe es
la presentación:

- el PDF: la tabla se sale de la hoja y se corta;
- *Ver decimales*: JavaScript solo maneja ~15 cifras, así que mostraba `98765432109876543210`
  como `98765432109876540000`.

**La regla:** ningún grupo de cifras de lo escrito pasa de 9 (`12.34` → 12 y 34; `3/4` → 3 y 4).
Así `999999999`, `0.123456789` y `123456789/987654321` entran, y `1000000000` o `1234567890/7` no.

**Dónde se aplica:** `FraccionDeEntrada` solo en `schemas/problema.py`. Lo que sale del motor sigue
con `Fraccion`, sin tope, porque al pivotar las fracciones crecen solas —en una prueba, hasta 21
cifras— y recortarlas sería un error de cálculo.

**De paso:** la celda ya no muestra siempre «Escribe un número…». `motivoInvalido()` dice si falla
el formato o el tamaño, y el esquema de zod usa ese mismo motivo.

### Asignatura corregida y aviso de proyecto sin fines de lucro (2026-10-21)

Rama `feature/sprint-4-asignatura-y-aviso`.

| Commit | Qué | Responsable |
|---|---|---|
| `fix: corregir el nombre de la asignatura` | Es **Gestión de Proyectos de Software**, no Investigación de Operaciones | Angel17jc |
| `feat(frontend): avisar que es un proyecto estudiantil sin fines de lucro` | Tarjeta en Nosotros y línea en el pie | Angel17jc |
| `test(frontend): probar el aviso de sin fines de lucro` | | Angel17jc |

- **La asignatura** sale del mismo sitio en los dos lados (`ASIGNATURA` en `lib/proyecto.ts` y en `app/proyecto.py`), así que con cambiarla ahí se corrigió el pie, la página Nosotros y el PDF. También se ajustó el README.
- **El aviso** lo pidió el docente: dice que es un trabajo estudiantil con propósito educativo y suma tres puntos —uso libre y gratuito, sin publicidad ni cobros, y sin datos personales—. El texto vive en `SIN_LUCRO`, dentro de `lib/proyecto.ts`.
- **Dónde se ve:** la tarjeta, al final de Nosotros; la versión corta, en el pie de todas las páginas, dentro de una pastilla para que se note.
- **Sin descargos:** la primera versión del pie decía «sin relación oficial con la universidad». Se quitó: la calculadora está hecha para que la usen estudiantes y docentes, así que el aviso dice para qué sirve, no de qué no responde.

### PDF: encabezado de la facultad y «Página X de N» (2026-10-21)

Rama `feature/sprint-4-pdf-encabezado`.

| Commit | Qué | Responsable |
|---|---|---|
| `build(exportacion): agregar el logo de la Facivitec para el PDF` | `app/exportacion/recursos/facivitec.png`, 712 × 160, como dato del paquete | Angel17jc |
| `feat(exportacion): poner el logo de la facultad y «Página X de N» en cada hoja` | Encabezado, pie y ficha de la primera página | Angel17jc |
| `test(exportacion): probar el encabezado, el pie y la numeración del PDF` | | Angel17jc |

- **En todas las hojas:** arriba el logo de la Facivitec, el problema a la derecha y una línea con los dos colores del logo (azul `#28235B` y verde `#01953F`); abajo, los tres autores y «Página X de N».
- **Cómo se cuenta el total:** ReportLab dibuja hoja por hoja y solo sabe cuántas hay al final. `lienzo_numerado` guarda cada hoja sin cerrarla y las pinta todas al guardar el documento.
- **Primera página:** el método, el estado, los pasos, la solución y Z pasan de ser una lista de texto a una ficha de dos columnas; bajo el título van la universidad y la facultad, y los autores siguen a la vista.
- **Comprobado** sobre un PDF de verdad (47 pasos, 15 hojas): el logo se dibuja en las 15 y la numeración va de «Página 1 de 15» a «Página 15 de 15». Visto además en el visor del navegador.

### Validación de la entrada, en los dos lados (2026-10-21)

Dos reglas nuevas, cada una **en el frontend y en el backend**. La del backend es la que manda:
a `POST /resolver` se llega sin pasar por la pantalla.

| Regla | Frontend | Backend |
|---|---|---|
| No se escriben letras en los campos numéricos | `sePuedeEscribir` filtra la escritura (`features/modelo/fraccion.ts`) y `onKeyDown` el tamaño del modelo | `FORMATO` en `schemas/fraccion.py` |
| El modelo no puede estar todo en cero | `motivoDelModelo` (`features/modelo/reglas.ts`), en el esquema de zod y en el aviso de arriba | `validar_que_no_sea_todo_cero` en `schemas/problema.py` |

- **Por qué lo del cero:** con la función objetivo en cero, Z vale 0 siempre; con una restricción en cero, esa fila no dice nada. Antes se resolvía igual y el desarrollo no enseñaba nada.
- **Lo que sí se acepta:** un lado derecho en 0, y coeficientes sueltos en 0 mientras quede alguno distinto.
- **Desajuste que apareció al revisarlo:** `Fraction()` de Python admite «1e5» y «1_0», que el campo de la pantalla no deja escribir. Ahora el texto pasa primero por el mismo formato que usa el frontend.
- **El aviso dice cuál es el problema** en vez de «Revisa los campos marcados en rojo», porque con el modelo en cero no hay ninguna celda en rojo que mirar.
- Se quitó `test_titulo_de_una_funcion_objetivo_vacia`: ese problema ya no se puede construir.

### Validación de los campos numéricos (2026-10-21)

Rama `feature/sprint-4-validacion-campos`. **Solo filtra lo que se puede teclear; no cambia qué
se acepta al resolver.**

| Commit | Qué | Responsable |
|---|---|---|
| `feat(frontend): no dejar escribir letras en los campos numéricos` | Coeficientes, lado derecho y tamaño del modelo | Angel17jc |
| `test(frontend): probar que los campos numéricos no admiten letras` | | Angel17jc |

- **Coeficientes y lado derecho** (`CampoFraccion`): entra solo lo que puede llegar a ser un número
  —cifras, un signo delante, punto o coma, y barra de fracción—, con `sePuedeEscribir` en
  `features/modelo/fraccion.ts`. Se deja pasar lo que está a medias (`-`, `3.`, `3/`) porque se
  escribe tecla a tecla.
- **Tamaño del modelo** (`PasoTamano`): solo cifras. Un `<input type="number"> `deja escribir «e»,
  «+», «-» y el punto decimal, así que se filtra también en `onKeyDown`.
- **Lo que no cambió:** `esFraccionValida` sigue igual, y los valores que se pueden teclear pero no
  valen (`3/0`, `3/`) siguen marcando la celda con su mensaje.
- Dos pruebas escribían `abc` y `1,5,2` para provocar el error; ahora usan `3/0`, que sí se teclea.

### Auditoría de QA sobre la versión publicada (2026-11-02)

Rama `feature/sprint-5-auditoria`. Se auditó todo el código con cinco revisiones en paralelo
—seguridad, carga, robustez del frontend, código muerto y corrección del motor— pensando en un
aula de ~50 estudiantes usándola a la vez. **El motor salió limpio:** ~10 800 modelos comparados
contra SciPy y contra un simplex exacto escrito aparte, sin una sola discrepancia. Lo que se
arregló fue lo que la aplicación *decía* y lo que la rodea.

| Commit | Qué | Gravedad |
|---|---|---|
| `fix(simplex): anunciar óptimos múltiples solo cuando la solución cambia de verdad` | Decía «hay más de una solución óptima» en modelos con **un solo punto** factible, en el 10–22 % de las veces que lo afirmaba | Alta |
| `fix(frontend): poner tiempo límite a las peticiones y pantalla de error en español` | Sin tiempo límite, una red colgada dejaba «Resolviendo…» para siempre y al recargar se perdía el modelo escrito; sin `errorElement`, un fallo mostraba la pantalla de React Router en inglés y sin menú | Alta |
| `fix(frontend): calcular los decimales con BigInt para que no salga NaN` | Con fracciones de 9 cifras el motor genera numeradores de 633 cifras; `Number()` los convertía en `Infinity` y «Ver decimales» mostraba `NaN` | Alta |
| `fix(db): no guardar el desarrollo entero cuando ocupa demasiado` | Una fila podía ocupar más de 1 MB: ~1100 enlaces llenaban el gigabyte gratuito de Neon y dejaban a toda la clase sin «Compartir enlace». Ahora se rehace al abrir | Alta |
| `perf: declarar maxDuration, cachear los archivos con hash y espaciar el sondeo de /health` | El PDF más pesado tarda 7,5 s y no había `maxDuration`; los archivos con hash se revalidaban en cada carga; `/health` se sondeaba cada 30 s (~6000 invocaciones por hora de clase) | Media |
| `refactor: quitar el código y las dependencias que ya no usa nadie` | `utils.ts`, `ESTILO_SUAVE`, `CIUDAD`, `a_decimal`, la variable `ENTORNO` (que no la leía nadie) y tres dependencias de andamiaje | Baja |

**Carga medida contra producción**, no estimada: 50 «Resolver» a la vez → 50/50 OK, mediana
1,86 s, p95 3,08 s; 150 peticiones en 32 s → 150/150 OK; una petición en caliente, 0,35 s. El peor
caso posible (Klee-Minty 6×6, 831 pasos) responde en 0,9 s y su PDF de 1,96 MB en 7,5 s. **El aula
aguanta**; la cola larga es el arranque en frío de Vercel, no el cálculo.

**Comprobado antes de dar por bueno el cambio del motor:** 43 modelos dejaron de anunciar óptimos
múltiples y, comprobando la cara óptima variable por variable, **ninguno** tenía de verdad más de
una solución. Las dos pruebas que ya existían (caso 8 y la de `reglas.py`) siguen pasando porque
su razón mínima es 3.

**Publicado en producción el 2026-11-02** (`2edeaa0`) y comprobado sobre el sitio real, no
sobre el informe de Vercel:

| Comprobación | Resultado |
|---|---|
| Región factible de un solo punto | `optimo` (antes anunciaba óptimos múltiples) |
| Ejemplo del profesor | Z = 8375/2 en 0,33 s |
| Óptimos múltiples de verdad (caso 8) | los sigue anunciando |
| Enlace de un desarrollo de 831 pasos | guardar 1,8 s · abrir 0,7 s · devuelve los 831 pasos |
| PDF del peor caso | 200 en 7,6 s · 1,91 MB |
| Archivos con hash | `public, max-age=31536000, immutable`, más `nosniff`, `SAMEORIGIN` y `Referrer-Policy` |

**Pendiente de la auditoría, no bloquea:** regla de *rate limit* en Vercel Firewall (es
configuración del panel, no código), dividir el bundle con `React.lazy` para que KaTeX no viaje en
la primera carga, y los detalles menores de accesibilidad y de carrera entre mutaciones.

### Cierre del Sprint 4 y versión 1.0.0 (2026-11-01)

Rama `feature/sprint-4-cierre`. Con esto se cierran los cuatro sprints del plan.

| Commit | Qué | Responsable |
|---|---|---|
| `docs: agregar el guion de la demo` | [demo.md](demo.md): reparto por minutos, qué se dice en cada paso, preguntas probables y plan B | Angel17jc |
| `docs: cerrar el Sprint 4 en el README, la guía y el plan` | | Angel17jc |

- **El guion** parte de tres supuestos —12 minutos, presentan los tres y el profesor puede querer
  escribir un problema suyo— y trae un recorte a 5 minutos por si la sustentación es más corta.
  Los tres casos de respaldo que propone están comprobados contra el motor: el ejemplo en
  *Minimizar* da `Z = 2125/6`, `Max x1; x1 ≥ 10; x1 ≤ 5` sale **infactible** y `Max x1; x1 ≥ 2`
  sale **no acotado**.
- **Ramas:** se borraron las 22 ramas ya integradas, en GitHub y en local. Antes se comprobó una
  por una que su trabajo estuviera en `develop`. En el repositorio solo quedan `develop` y `main`.
- **Lo que queda es opcional** y no bloquea la entrega: Playwright en CI, una prueba del flujo en
  móvil, automatizar la comparación con la calculadora de referencia y aligerar el 6 × 6.

### El aporte de cada integrante en Nosotros (2026-10-21)

Rama `feature/sprint-4-aportes-equipo`. Las tarjetas del equipo resumían el trabajo de cada quien
en una sola frase, demasiado general para una página que es la carta de presentación del equipo.

| Commit | Qué | Responsable |
|---|---|---|
| `feat(frontend): detallar en Nosotros todo lo que hizo cada integrante` | Lista completa por persona, sacada del historial de commits | Angel17jc |
| `test(frontend): probar la lista de aportes del reverso de la tarjeta` | | Angel17jc |

- `Autor` en `lib/proyecto.ts` cambia: la frase única `aporte` se parte en `resumen` (una línea, en
  el frente de la tarjeta) y `aportes` (la lista, en el reverso). Entre 11 y 12 puntos por persona.
- La tarjeta ya no mide 280 px fijos. **Al voltearla, el reverso pasa al flujo y la estira** para
  que quepa la lista entera: nada de recortes ni de scroll dentro de la tarjeta. La rejilla usa
  `items-start`, así solo crece la tarjeta abierta y las otras dos se quedan como estaban.
- Comprobado en el navegador a 1440 px y a 390 px: sin scroll interno, sin desborde horizontal y
  sin errores de consola.

### Publicación del 2026-10-21

`develop` → `main` con `--ff-only`: **38 commits**, siete tandas de trabajo que llevaban sin publicar
desde el 19 de octubre. Las dos ramas quedan en `358b2ab`.

| Tanda | Commits | Qué |
|---|---|---|
| Rediseño de Antonio | 9 | Laterales animados, editar desde la solución, encabezado y pie oscuros, página Nosotros, el docente en el pie |
| Validación de campos | 3 | No se escriben letras en los números |
| Modelo en cero | 4 | No se resuelve todo en cero; la API acepta el mismo formato que la pantalla |
| PDF | 5 | Logo de la Facivitec, «Página X de N» y cuadro de créditos |
| Identidad y textos | 5 | Asignatura corregida, aviso sin fines de lucro, uso académico destacado |
| Límite de 9 cifras | 5 | En los dos lados, aprobado por el profesor |
| Documentación | 5 | README, guía, plan y el manual de uso |
| Registros de avance | 2 | |

**Comprobado sobre el sitio publicado**, no sobre el informe de Vercel: el ejemplo del profesor da
Z = 8375/2; la tabla sale `Base | Cb | b(X₀) | x₁ | x₂ | H₁ | H₂ | A₁ | A₂`; un número de 10 cifras
avisa; la página Nosotros muestra el aviso de sin fines de lucro; `/health` responde con base de
datos; y no hay errores de consola. Los tres flujos de CI, en verde.

### Documentación al día (2026-10-21)

Rama `feature/sprint-4-documentacion`.

| Commit | Qué | Responsable |
|---|---|---|
| `docs: poner al día el README y agregar el manual de uso` | El README contaba el proyecto de hace dos semanas; el manual es nuevo | Angel17jc |
| `docs: poner al día la guía para continuar` | Estado, frontend tras el rediseño, decisiones y lo que falta | Angel17jc |
| `docs: marcar en el plan lo hecho del Sprint 4 y lo que falta` | PLAN.md §18 | Angel17jc |

- **[docs/manual.md](manual.md)** es nuevo y va dirigido a quien **usa** la calculadora, no a quien la programa: cómo escribir el modelo, qué acepta cada casilla, cómo leer el paso a paso, qué se exporta y cuáles son los límites. Cierra el commit `docs: agregar manual de usuario` del Sprint 4.
- **El README** decía que el Sprint 2 estaba a medias y daba 245 pruebas de backend. Ahora lista lo que hay, incluida la API completa y la estructura real de carpetas.
- **La guía** tenía el frontend de antes del rediseño y daba por pendientes los sprints 2 y 3. Se reescribieron el estado, el frontend, las decisiones que hay que conocer antes de tocar el código y lo que falta de verdad.
- **Qué quedó pendiente a propósito:** el guion de la demo (`docs/demo.md`), que se escribe cuando se sepa cómo será la sustentación.

### Estado de las issues (2026-10-21)

| Issue | Qué pedía | Estado |
|---|---|---|
| [#1](https://github.com/Angel17jc/MetodoSimplexCalculadora/issues/1) · Acordeón del paso a paso | Un solo grupo plegado abierto a la vez, con animación | ✅ Cerrada el 2026-10-14 ([PR #2](https://github.com/Angel17jc/MetodoSimplexCalculadora/pull/2)) |
| [#4](https://github.com/Angel17jc/MetodoSimplexCalculadora/issues/4) · Rediseño Grafito | Toda la interfaz con la paleta blanco, grafito y mostaza | ✅ Cerrada el 2026-10-21 ([PR #5](https://github.com/Angel17jc/MetodoSimplexCalculadora/pull/5), ampliado por el [#6](https://github.com/Angel17jc/MetodoSimplexCalculadora/pull/6) y el [#7](https://github.com/Angel17jc/MetodoSimplexCalculadora/pull/7)) |

Criterios de la #4 comprobados sobre `develop` antes de cerrarla: no queda ni un color fuera de la
paleta (`slate-*`, `amber-*`, `sky-*`, `emerald-*`, `gray-*`, `zinc-*`: cero coincidencias); a 390 px
no hay desplazamiento horizontal en Calculadora, Solución, Ejemplos, Historial ni Nosotros; el foco
se ve al recorrer con el tabulador; y pasan `tsc`, `oxlint`, 138 pruebas de frontend, 285 de backend,
`build` y las 5 de Playwright.

### Laterales, edición desde la solución y página Nosotros (2026-10-19)

[PR #7](https://github.com/Angel17jc/MetodoSimplexCalculadora/pull/7) de AntonioMedranda10, rama
`feature/sprint-4-laterales-y-edicion`, integrado a `develop` el 2026-10-21 (9 commits).

- **Calculadora:** laterales con «Cómo se usa», los valores que se aceptan, conceptos clave, un cubo animado y el carrusel de los pasos de cada iteración.
- **Solución:** se puede editar el modelo y volver a resolverlo sin regresar a la calculadora.
- **Encabezado y pie en oscuro**, con el docente en el pie.
- **Página Nosotros** con una tarjeta por integrante que gira al pulsar «Ver aporte».

### Revisión del profesor (2026-10-09)

Probó la calculadora con un ejercicio de clase (**Max x1 + 2x2; x1 + 3x2 ≤ 9; 2x1 + x2 ≤ 8**, PDF `max-x1-2x2.pdf`) y dijo que **la resolución está bien**. Pidió dos cosas: **cambiar de posición las columnas** y **agregar ciertas cosas necesarias**.

- **Comprobado:** ese mismo ejercicio en la [calculadora de referencia](https://www.plandemejora.com/calculadora-metodo-simplex-online/) da **las mismas tres tablas**, con las mismas fracciones y Z = 7.

**Lo que pidió exactamente (2026-10-14):**

1. **Primero `Base`, después `Cb`.** No mover nada más de sitio.
2. **Las holguras se llaman `H`,** no `S`.
3. **La columna del lado derecho se titula `b(X0)`.**

Los tres son de presentación: el algoritmo no cambia. Hechos en `feature/sprint-4-tabla-del-profesor` e integrados a `develop` el 2026-10-14 ([PR #3](https://github.com/Angel17jc/MetodoSimplexCalculadora/pull/3)):

| Commit | Qué | Responsable | Hash |
|---|---|---|---|
| `feat(frontend): poner la columna Base antes que Cb` | | Angel17jc | `e377e6e` |
| `feat(exportacion): poner la columna Base antes que Cb en el PDF` | | Angel17jc | `e0d5c66` |
| `test(exportacion): probar que el PDF pone Base antes que Cb` | | Angel17jc | `0c23935` |
| `feat(simplex): llamar H a las variables de holgura y exceso` | Nombre en el motor; se regeneró el contrato de la API | Angel17jc | `ba043df` |
| `test(frontend): usar H en las pruebas que nombran las holguras` | | Angel17jc | `d148153` |
| `feat(frontend): titular b(X0) la columna del lado derecho` | En la web y en el PDF | Angel17jc | `314e8c8` |
| `docs: anotar el orden de columnas y los nombres pedidos por el profesor` | | Angel17jc | `cc80254` |
| `fix(backend): comprobar la fracción exacta sobre el atributo, no sobre model_dump` | No es de la tabla: pydantic 2.14 rompió esa prueba y dejaba el CI en rojo | Angel17jc | `a83b797` |

- **Sobre la letra H:** en el modelo la misma letra nombra la holgura de las `≤` y el exceso de las `≥` (el exceso lleva −1). Las dos pasaron a `H`. Si el profesor quiere que el exceso siga siendo `S`, hay que separarlos y eso sí cambia la numeración.
- **La rama `feature/sprint-4-columnas-tabla` (Yeiker-Lopez) se descartó y se borró** el 2026-10-25, en local y en GitHub. Movía `b` al final de la tabla, una suposición anterior a la aclaración del profesor. Solo se rescató su corrección de «Cj fi» (tabla siguiente).
- **Lo que falta:** saber qué más hay que agregar. Se le mandaron preguntas concretas (columna de razón, fila `Zj` aparte, nombre de cada fila y cómo titular la fila Z).

**Corrección rescatada** (rama `feature/sprint-4-flecha-cj-pdf`, desde `develop`): la fila Cj del PDF decía «Cj fi», porque Helvetica no trae «→».

| Commit | Qué | Responsable | Hash |
|---|---|---|---|
| `fix(exportacion): cambiar la flecha de Cj que la fuente del PDF no tiene` | Ahora dice «Cj ->» | Yeiker-Lopez | `f26432a` |
| `test(exportacion): probar que la fila Cj del PDF no usa la flecha` | | Yeiker-Lopez | `9416307` |

### Mejoras de interfaz (2026-10-13)

En `develop`, mientras llega la respuesta del profesor:

| Commit | Qué | Responsable | Hash |
|---|---|---|---|
| `feat(frontend): agregar al pie de página los autores y el repositorio` | Pie con los tres nombres y su usuario de GitHub | Angel17jc | `4c15458` |
| `test(frontend): probar los autores del pie de página` | | Angel17jc | `2ca672b` |
| `fix(frontend): evitar que el separador del pie quede al inicio de línea` | En el teléfono los «·» saltaban de línea | Angel17jc | `8ff3274` |
| `feat(frontend): poner un título de pestaña en cada pantalla` | «Max x1 + 2x2 · Simplex Paso a Paso» | Angel17jc | `55b239e` |
| `test(frontend): probar el título de pestaña de cada pantalla` | | Angel17jc | `2a8e844` |
| `feat(frontend): mostrar una barra de avance en los controles del paso a paso` | Cuánto falta del desarrollo, de un vistazo | Angel17jc | `e9f598e` |
| `fix(frontend): quitar del pie el enlace al repositorio` | Decisión del equipo: no se publica el enlace | Angel17jc | `ebcce49` |
| `feat(frontend): ofrecer volver a abrir el último problema al recargar` | Al recargar `/solucion` la pantalla quedaba vacía | Angel17jc | `9a163e2` |
| `test(frontend): probar que se puede volver a abrir el último problema` | | Angel17jc | `f780b33` |
| `chore(frontend): permitir cambiar los puertos de las pruebas de punta a punta` | `PUERTO_API` y `PUERTO_WEB` | Angel17jc | `254b1a3` |
| `docs: explicar cómo correr las pruebas de punta a punta con otros puertos` | | Angel17jc | `28b68ef` |

Antes, el 2026-10-08: los campos del paso 1 ya no traen 2 variables y 3 restricciones puestas, y el tiempo límite de cada prueba del frontend subió a 15 s.

### Issue #1 · Acordeón de los grupos plegados (2026-10-13)

[Issue #1](https://github.com/Angel17jc/MetodoSimplexCalculadora/issues/1), abierta por AntonioMedranda10 y asignada a Angel17jc. Rama `feature/sprint-2-acordeon-exclusivo`, desde `develop`.

| Commit | Qué | Responsable | Hash |
|---|---|---|---|
| `feat(frontend): abrir un solo grupo plegado a la vez` | Los grupos ya no son `<details>`: quién está abierto lo decide `VistaPasoAPaso` | Angel17jc | `fec8a18` |
| `feat(frontend): animar al abrir y cerrar grupos plegados` | 300 ms de altura y opacidad, la flecha gira, `inert` al cerrar | Angel17jc | `5927e25` |
| `test(frontend): probar el acordeón de grupos plegados` | | Angel17jc | `a8cc551` |
| `fix(frontend): no dejar una franja visible al cerrar un grupo plegado` | El relleno de la lista ocupaba 17 px con el grupo cerrado | Angel17jc | `72329a0` |

- **Cómo se guarda el estado:** el grupo abierto se recuerda junto al grupo actual, así que al cambiar de grupo (siguiente iteración, pestañas de fase, flechas o pulsar un paso) deja de coincidir y se cierra solo. Sin `useEffect`.
- **Comprobado en el navegador** con el ejemplo del profesor: abrir uno cierra el otro con animación, cerrado mide 0 px, lleva `inert` y sus botones no reciben el foco.

### Issue #4 · Rediseño Grafito (2026-10-14, publicado el 2026-10-19)

[Issue #4](https://github.com/Angel17jc/MetodoSimplexCalculadora/issues/4): la interfaz con el diseño elegido (blanco, grafito y mostaza), según [docs/rediseno/README.md](rediseno/README.md). Primero se asignó a Angel17jc; la tomó AntonioMedranda10. Rama `feature/sprint-4-rediseno-grafito`, desde `develop`.

| Commit | Qué | Responsable | Hash |
|---|---|---|---|
| `build(frontend): agregar las fuentes Figtree y JetBrains Mono` |  | AntonioMedranda10 | `a373002` |
| `feat(frontend): definir la paleta Grafito como colores de Tailwind` | Tokens en `@theme` de `index.css`; se quita Geist | AntonioMedranda10 | `058851a` |
| `feat(frontend): rediseñar el encabezado y el pie` | Menú píldora con el enlace nuevo **Solución** | AntonioMedranda10 | `4575d20` |
| `feat(frontend): rediseñar la calculadora en una sola columna` |  | AntonioMedranda10 | `59f4063` |
| `feat(frontend): elegir Maximizar o Minimizar con un interruptor` | Radios nativos con forma de botón | AntonioMedranda10 | `7e2bc43` |
| `feat(frontend): elegir el signo de cada restricción con botones` |  | AntonioMedranda10 | `28c9186` |
| `feat(frontend): agregar atajos a los ejemplos en la calculadora` | Hook `useResolverYMostrar`, compartido con Ejemplos | AntonioMedranda10 | `b788207` |
| `feat(frontend): mostrar en la barra de acción con qué método se resolverá` | Corrige la expresión que detectaba el lado derecho negativo | AntonioMedranda10 | `fe58f4e` |
| `feat(frontend): rediseñar el resumen de la solución` |  | AntonioMedranda10 | `1b52205` |
| `test(frontend): probar el modelo, los botones y el caso sin óptimo del resumen` |  | AntonioMedranda10 | `7ab1d31` |
| `feat(frontend): agregar el recorrido de fases e iteraciones` | Reemplaza a las pestañas de fase | AntonioMedranda10 | `2ac5028` |
| `feat(frontend): aplicar el rediseño al acordeón de grupos plegados` | Solo estilo; sus pruebas no cambian | AntonioMedranda10 | `c49dde5` |
| `feat(frontend): rediseñar la tabla simplex` |  | AntonioMedranda10 | `e35d1df` |
| `feat(frontend): rediseñar el panel de la operación y el registro de la iteración` |  | AntonioMedranda10 | `c5af444` |
| `feat(frontend): llevar los controles del paso a paso a una barra flotante` |  | AntonioMedranda10 | `cae0076` |
| `feat(frontend): aplicar el rediseño a Ver todo, Ejemplos e Historial` |  | AntonioMedranda10 | `c27389b` |
| `fix(frontend): revisar contraste, foco visible y teléfono del rediseño` | `apagado` pasa a `#656971` | AntonioMedranda10 | `d2cd78f` |
| `test(frontend): actualizar las pruebas de Playwright al rediseño` |  | AntonioMedranda10 | `6abaea0` |

- **Lo que no cambió:** el acordeón (uno abierto a la vez, animación, `inert`), los nombres accesibles de los controles y que el frontend no calcula nada.
- **Diferencias con la especificación:**
  - *Importar JSON* se quedó en el encabezado de la calculadora, no en la barra de acción.
  - Los chips del recorrido se llaman «Ir a …» (por ejemplo «Ir a Fase 2 · Tabla inicial») para no chocar con los encabezados del acordeón, que tienen el mismo texto.
  - La leyenda de la tabla (entra, sale, pivote) solo aparece cuando el paso marca el pivote: el motor resalta filas y columnas por otros motivos, y ahí «sale» sería falso.
  - El contador de la barra dice «Paso 12 de 47», no «12 de 47», porque las pruebas buscan ese texto.
- **Comprobado** en Chrome a 1440 px y a 390 px: sin desplazamiento horizontal de la página, con el menú en una línea en el teléfono. Contraste AA de todos los textos sobre sus fondos.
- **De «Qué falta», esto avanza** los puntos 1 a 3 (formulario y paso a paso en el teléfono, foco y contraste). Falta su prueba Playwright en móvil (punto 4).

### Laterales, edición, encabezado, pie y Nosotros (2026-10-19)

Pedidos de AntonioMedranda10 sobre el rediseño, a partir de maquetas en lienzos de diseño. Rama `feature/sprint-4-laterales-y-edicion`, desde `develop`. Por pedido suyo, **un commit por pedido**: cada `feat` lleva sus pruebas dentro.

| Commit | Qué | Responsable | Hash |
|---|---|---|---|
| `feat(frontend): agregar laterales animados a la calculadora` | «Cómo se usa», el cubo por cuyos vértices camina el simplex y tarjetas de conceptos que se voltean; botón de pausa | AntonioMedranda10 | `f64ef92` |
| `feat(frontend): editar el modelo desde la solución y volver a resolverlo` | Botón «Editar modelo» en la solución; el formulario pasa a `FormularioModelo` | AntonioMedranda10 | `a256f1d` |
| `feat(frontend): agregar el carrusel de pasos y reordenar los laterales` | Anillo 3D con los seis pasos de una iteración; los conceptos pasan a la izquierda | AntonioMedranda10 | `ce23170` |
| `feat(frontend): rediseñar el encabezado en oscuro con acento mostaza` | Logo de la Uleam en pastilla blanca y «Ingeniería de Software · Uleam» | AntonioMedranda10 | `4122471` |
| `feat(frontend): rediseñar el pie de página en oscuro y en cuatro columnas` | La app, la universidad, el equipo con iniciales y «Explorar» | AntonioMedranda10 | `1a1c5ee` |
| `feat(frontend): agregar la página Nosotros` | Ruta `/nosotros`: portada con el cubo, tarjetas 3D del equipo que se voltean, docente y universidad | AntonioMedranda10 | `9c50a48` |
| `feat(frontend): separar los laterales de la calculadora y alinearlos` | 72 px a cada lado y los cuatro bloques alineados con subgrid | AntonioMedranda10 | `8b1ff73` |

- **Laterales:** solo desde 1360 px de ancho; todo es CSS, se pausa con un botón y queda quieto con «reducir movimiento».
- **Editar desde la solución:** reemplaza a «Editar datos», que solo llevaba a la calculadora. Comprobado: el ejemplo del profesor cambiado a Minimizar da x1 = 50/3, x2 = 25/2, Z = 2125/6.
- **Pruebas ajustadas:** las del menú buscan los enlaces dentro del menú principal y las de Playwright buscan los títulos de grupo dentro de `<main>`, porque el pie repite los enlaces y tiene títulos propios.
- **Comprobado** en Chrome a 1920, 1440, 1366 y 390 px, sin desplazamiento horizontal.
- **Por revisar:** los roles y aportes de la página Nosotros están en `frontend/src/lib/proyecto.ts`; la portada dice «tres estudiantes».

### Qué falta, en orden

| # | Commit | Por qué |
|---|---|---|
| 1 | `feat(frontend): adaptar formulario a móvil` | La cuadrícula de coeficientes no entra en una pantalla de teléfono |
| 2 | `feat(frontend): adaptar paso a paso a móvil` | La tabla debe poder desplazarse sin que se desplace toda la página |
| 3 | `fix(frontend): mejorar etiquetas, foco y contraste` | Accesibilidad: etiqueta en cada campo, foco visible y contraste AA |
| 4 | `test(frontend): probar flujo completo en móvil con Playwright` | Dejarlo comprobado, no solo mirado |
| 5 | `perf(simplex): reducir tamaño de respuesta para 6 × 6` | Un problema 6 × 6 genera muchos pasos; medir y aligerar si hace falta |
| 6 | `test(simplex): comparar ejemplo del profesor Max con la referencia` | Cierra el único pendiente del Sprint 2 |
| 7 | `docs: agregar manual de usuario` | Para el profesor y los estudiantes |
| 8 | `docs: agregar guion de demo` | Qué mostrar en la sustentación y en qué orden |
| 9 | `chore(release): publicar versión 1.0.0` | Etiqueta `v1.0.0` |

### Tareas del equipo (no son de programar)

- [x] ~~**Activar Web Analytics en el panel de Vercel**~~: activado el 2026-11-21 y comprobado en producción (`/_vercel/insights/script.js` responde 200). Plan Hobby: 50.000 eventos al mes, un mes de historial y **sin posibilidad de que cobren de más**; el aula gastará unos 3.000.
- [ ] **Invitar a AntonioMedranda10 al proyecto de Vercel** (Settings → Members): sin eso sus commits no generan vista previa ni despliegan. Ojo: en el plan Hobby la colaboración en equipo no está disponible («Team collaboration features: —»), así que hoy el panel solo lo ve Angel17jc; para más miembros haría falta Pro.
- [x] ~~Borrar en GitHub las ramas ya integradas~~ (se fusionan con rebase, así que Git no las marca como fusionadas: hay que comprobarlas con `git cherry main <rama>`): las 22 del Sprint 4 el 2026-11-01, y las dos del Sprint 5 el 2026-11-21. Solo quedan `main` y `develop`.
- [ ] Acta del proyecto: **completada el 2026-12-03** en `Acta proyecto 2026(2) - FINAL (completada).docx`, en la carpeta del proyecto (no está en el repositorio). Falta revisarla y firmarla.
- [x] ~~Decidir qué pasa con la rama `feature/sprint-4-columnas-tabla`~~: descartada y borrada el 2026-10-25; solo se rescató la corrección de «Cj fi» del PDF.
- [x] ~~Meter el ejemplo del profesor en la calculadora de referencia~~: hecho el 2026-10-13, coincide tabla por tabla.
- [x] ~~Abrir un PDF exportado y revisarlo~~: revisado el 2026-10-21, con el encabezado de la facultad.
- [x] ~~Confirmar con el profesor el límite de 6 × 6 y la numeración~~: confirmado; además aprobó el límite de 9 cifras.

### Versiones publicadas

| Etiqueta | Commit | Qué incluye |
|---|---|---|
| `v0.3.0` | `22b4239` | Sprints 0 a 3, desplegado en Vercel con base de datos en Neon |
| `v1.0.0` | `70b99fc` | Publicado el 2026-11-01: **la entrega**. Simplex normal y Dos Fases paso a paso, PDF, exportar e importar, compartir por enlace, rediseño Grafito, la tabla como la pidió el profesor y las validaciones |
| *(sin etiqueta)* | `e3f0c7a` | Publicado el 2026-10-22: Nosotros detalla lo que hizo cada integrante, y el README al día |
| *(sin etiqueta)* | `358b2ab` | Publicado el 2026-10-21: rediseño Grafito, revisión del profesor, validaciones, PDF con encabezado de la facultad y documentación |

---

## Historial

| Fecha | Quién | Qué |
|---|---|---|
| 2026-12-03 | Angel17jc | **Publicado** (`57f8954`, PR #32): cerrados los avisos de seguridad del CLI de `shadcn`, que solo corre a mano: `cross-spawn` **crítico** (inyección de comandos en Windows, publicado el 2026-12-01 y aún no visible en Dependabot) y `minimatch` moderado (alerta #44). `shadcn` sube a 4.24.0 y `npm audit` da 0; nada de lo que llega al navegador cambia y el CSS sale idéntico. El lock se generó con npm 11.19.1, la del CI: con el npm 11.6.2 de Windows se perdían `@emnapi/core` y `@emnapi/runtime` y `npm ci` fallaba. Comprobado en producción: las 26 fuentes en `/assets`, Max da Z = 8375/2 y Min 2125/6 |
| 2026-12-03 | Angel17jc | **Publicado** (`9cb4e91`, PR #30): Nosotros atribuye el plan del proyecto a Angel, que lo escribió; Antonio lo coordinó y escribió la guía para continuar. Queda igual que en el acta del proyecto, completada ese día. Comprobado en producción: el paquete servido trae los textos nuevos y ya no el viejo. Frontend 196 |
| 2026-11-21 | Angel17jc | **Publicado** (`fa3152a`): la página de privacidad enlaza el perfil de GitHub de quien administra, no el repositorio. El repositorio es privado y nombrarlo en una página abierta lo exponía. Comprobado en producción: ningún enlace de las cinco páginas apunta a un repositorio |
| 2026-11-21 | Angel17jc | **Publicado en producción** (`554d5e8`) el repaso de seguridad; verificado contra el sitio real: Max da Z = 8375/2, Min 2125/6, el PDF sale con 15 páginas y no hay errores de consola. Borradas las dos ramas del Sprint 5 |
| 2026-11-21 | Angel17jc | **Repaso de seguridad de las dependencias** (PR #28): `npm audit` de 20 avisos a 4 y **0 en lo que llega al navegador** (`zod`, `shadcn` a `devDependencies`, `vite`, `vitest`); en el backend, `pillow` con 42 CVE y `certifi` actualizados en el entorno local. **Alertas de Dependabot activadas.** En `develop`, sin publicar |
| 2026-11-21 | Angel17jc | **Publicada en producción** (`ea54db0`) la medición de visitas, activada en el panel de Vercel y comprobada sobre el sitio real: `/privacidad` y el script de analítica responden |
| 2026-11-21 | Angel17jc | **Medición de visitas** con Vercel Web Analytics, sin cookies y con el enlace compartido enmascarado, y **página Privacidad** enlazada en el pie (PR #27, `6bfc2df`). Frontend 195, punta a punta 5. En `develop`, sin publicar. Falta activarlo en el panel de Vercel |
| 2026-11-21 | Angel17jc | Anotado en la guía (§7) que en Windows las pruebas del frontend deben correrse **desde PowerShell**: desde Git Bash fallan los 24 archivos a la vez por una doble copia de `vitest` |
| 2026-11-02 | Angel17jc | **Publicados en producción** (`2edeaa0`) los seis arreglos de la auditoría, verificados sobre el sitio real |
| 2026-11-02 | Angel17jc | **Auditoría de QA** sobre `v1.0.0`: seis arreglos (óptimos múltiples falsos, red de seguridad del navegador, `NaN` en decimales, enlaces que llenaban la base, rendimiento y código muerto). Backend 310, frontend 185, punta a punta 5 |
| 2026-11-01 | Angel17jc | **Sprint 4 cerrado y `v1.0.0` publicada:** guion de la demo, documentación al día y limpieza de las 22 ramas ya integradas |
| 2026-11-01 | Angel17jc | **Publicado en producción** (`118102e`): los dos arreglos de Yeiker —la flecha de Cj del PDF y su cuenta de GitHub—, comprobados sobre el sitio real |
| 2026-11-01 | Angel17jc | Integrados en `develop` los dos arreglos de Yeiker: la flecha de Cj del PDF (#19) y su cuenta personal de GitHub (#20, rebasado en el #21). Comprobado en local: backend 312, frontend 178 y punta a punta 5. Sin publicar en `main` todavía |
| 2026-10-25 | YeikerLopez | El pie de página y Nosotros enlazan la cuenta personal de GitHub de Yeiker (`YeikerLopez`, `ffe0057`); `Yeiker-Lopez` es su cuenta institucional, con la que hizo los commits del Sprint 1 |
| 2026-10-25 | Yeiker-Lopez | Descartada y borrada `feature/sprint-4-columnas-tabla`; de ella se rescató la corrección de «Cj fi» en el PDF, en `feature/sprint-4-flecha-cj-pdf` (backend 312 pruebas) |
| 2026-10-22 | Angel17jc | **Publicado en producción** (`e3f0c7a`): Nosotros con el aporte detallado de cada integrante; comprobado sobre el sitio real |
| 2026-10-21 | Angel17jc | Nosotros detalla lo que hizo cada integrante: la tarjeta se estira al voltearla y lista entre 11 y 12 puntos por persona |
| 2026-10-21 | Angel17jc | **Publicado en producción:** 38 commits de `develop` a `main`, verificado sobre el sitio real |
| 2026-10-21 | Angel17jc | Documentación al día: README, guía para continuar, PLAN.md y un manual de uso nuevo para estudiantes y docentes |
| 2026-10-21 | Angel17jc | Límite de 9 cifras por número en los dos lados, aprobado por el profesor; la celda dice si falla el formato o el tamaño (backend 311 pruebas, frontend 177) |
| 2026-10-21 | Angel17jc | Corregido el nombre de la asignatura (Gestión de Proyectos de Software) y agregado el aviso de proyecto estudiantil sin fines de lucro |
| 2026-10-21 | Angel17jc | El PDF lleva el logo de la Facivitec en cada hoja, «Página X de N» y una primera página con ficha de resultado (backend 296 pruebas) |
| 2026-10-21 | Angel17jc | Se rechaza el modelo con todos los coeficientes en cero, en la pantalla y en la API; la API pasa a aceptar el mismo formato de número que el campo (backend 292 pruebas, frontend 161) |
| 2026-10-21 | Angel17jc | Los campos numéricos ya no admiten letras, ni los coeficientes ni el tamaño del modelo (frontend 159 pruebas) |
| 2026-10-21 | Angel17jc | PR #7 integrado a `develop` y comprobado; issue #4 cerrada después de repasar sus criterios sobre `develop` |
| 2026-10-19 | AntonioMedranda10 | Laterales animados en la calculadora (cubo, carrusel y conceptos), editar el modelo desde la solución, encabezado y pie oscuros y página Nosotros (frontend 138 pruebas, Playwright 5) |
| 2026-10-19 | Angel17jc | Identidad de la Uleam (logo y colores en el encabezado y el pie), pie con la universidad y los autores con su marca de GitHub, avisos del navegador cambiados por una tarjeta propia y PDF firmado con los autores |
| 2026-10-14 | AntonioMedranda10 | Issue #4: rediseño Grafito de toda la interfaz en 18 commits, con el recorrido de fases, la barra flotante de controles y la tabla nueva (frontend 124 pruebas, Playwright 5) |
| 2026-10-13 | Angel17jc | Issue #1: los grupos plegados del paso a paso funcionan como acordeón, con animación y accesibles con teclado (frontend 113 pruebas) |
| 2026-10-13 | Angel17jc | Pie de página con los autores, título de pestaña por pantalla, barra de avance del paso a paso y volver a abrir el último problema al recargar. Se comprobó el ejercicio del profesor contra la calculadora de referencia: mismas tablas (frontend 111 pruebas) |
| 2026-10-09 | Yeiker-Lopez | Revisión del profesor: columna del lado derecho al final de la tabla, en la app y en el PDF (rama `feature/sprint-4-columnas-tabla`, sin integrar) |
| 2026-10-08 | Angel17jc | Corrección vista en producción: el paso 1 ya no trae 2 variables y 3 restricciones puestas; los campos empiezan vacíos y el tamaño lo elige la persona (frontend 108 pruebas) |
| 2026-10-08 | Angel17jc | Etiqueta `v0.3.0`; `main` y `develop` alineadas sin commits de merge; Sprint 4 replanteado (el despliegue ya está hecho) |
| 2026-10-08 | Angel17jc | **Base de datos conectada** (Neon, región Ohio): *Compartir enlace* funciona en producción. Dos correcciones: `psycopg` pasó a dependencia normal (en Vercel no se instalan los extras) y `/health` ya no abre conexiones |
| 2026-10-08 | Angel17jc | **La app está en línea:** <https://metodo-simplex-calculadora.vercel.app> (Vercel, rama `main`). Guía alternativa en [despliegue-render.md](despliegue-render.md) |
| 2026-10-07 | Angel17jc | Despliegue: `develop` llevado a `main` con el Sprint 3 completo (283 pruebas de backend, 106 de frontend y 5 de punta a punta) |
| 2026-10-07 | Angel17jc | Despliegue en internet preparado: `vercel.json`, `api/index.py` y la [guía de Vercel](despliegue-vercel.md); Swagger pasa a `/api/v1/docs` |
| 2026-10-07 | Angel17jc | **Sprint 3 completado:** guardar y compartir por enlace (SQLite en pruebas, PostgreSQL opcional en producción) y las 3 pruebas Playwright de exportar e importar |
| 2026-10-07 | Angel17jc | Sprint 3: historial en el navegador, página Ejemplos y vista de impresión (frontend 100 pruebas) |
| 2026-10-07 | Angel17jc | Sprint 3 iniciado: `.simplex.json` (exportar e importar), PDF completo con ReportLab y los botones en el frontend |
| 2026-10-07 | Angel17jc | Despliegue: `develop` llevado a `main` con los Sprints 1 y 2 (245 pruebas del backend y 74 del frontend en verde) |
| 2026-10-07 | AntonioMedranda10 | Documentación para continuar: [guía](guia-para-continuar.md), `AGENTS.md`/`CLAUDE.md` para asistentes de IA, README y `algoritmo.md` al día |
| 2026-10-07 | AntonioMedranda10 | Avisos del motor (tabla inicial óptima, degeneración, empates por fase), regla de Bland (corrige el ciclo del ejemplo de Beale), casos 12, 14 y 15; frontend del Sprint 2 completo (modo paso a paso, acordeón, pestañas, Ver decimales, aviso de artificiales) y prueba Playwright del ejemplo del profesor |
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
