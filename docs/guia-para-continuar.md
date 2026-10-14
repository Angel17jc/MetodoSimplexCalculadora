# Guía para continuar el proyecto

Para quien retome el trabajo (una persona del equipo o su asistente de IA). Explica qué está hecho, cómo funciona el código, qué se decidió y qué falta, en orden.

**Escrita el:** 2026-10-07 · **Rama de trabajo:** `develop` (todo lo de esta guía ya está ahí)

Lee en este orden:

1. Esta guía.
2. [AGENTS.md](../AGENTS.md): reglas del repositorio, en corto.
3. [docs/avance.md](avance.md): cada paso del plan con su responsable y su commit.
4. [PLAN.md](../PLAN.md): el plan completo. Las secciones más útiles son la §8 (algoritmo), la §16 (casos de prueba) y la §18 (lista de commits por sprint).

---

## 1. Estado actual

| Sprint | Estado |
|---|---|
| 0 · Base | ✅ Completo |
| 1 · Simplex normal | ✅ Completo |
| 2 · Dos Fases | 🔄 Casi completo: falta un solo commit (comparar con la calculadora de referencia, ver §6.1) |
| 3 · Exportar e importar | ⬜ No empezado |
| 4 · Entrega | ⬜ No empezado |

**Pruebas:** backend 245 · frontend 74 · punta a punta (Playwright) 2. Todas pasan, y GitHub Actions está en verde.

**Qué funciona hoy:**

- **Calculadora** (`/calculadora`): tamaño (hasta **6 variables y 6 restricciones**), Max o Min y el modelo con ≤, ≥ e =. Avisa qué restricciones usarán variable artificial.
- **`POST /api/v1/resolver`** resuelve cualquier problema:
  - **Simplex normal:** todas las restricciones ≤ con lados derechos ≥ 0.
  - **Dos Fases:** si hay alguna ≥ o =.
  - **Estados:** óptimo, óptimos múltiples, no acotado e infactible.
  - **Casos especiales que también resuelve:** restricción redundante, artificial que queda en la base con valor 0, solución degenerada y ciclos (regla de Bland).
- **Solución** (`/solucion`), con dos modos:
  - **Paso a paso** (por defecto): una operación a la vez, con la tabla y su explicación.
    - Controles: Inicio, Anterior, Siguiente, Siguiente iteración, Reproducir/Pausar con velocidad, y teclas ← →.
    - A la derecha, el registro de la iteración actual.
    - Los demás grupos quedan plegados y hay pestañas Fase 1 / Fase 2.
    - Las celdas que cambian destellan.
  - **Ver todo:** la lista completa de pasos.
  - **Ver decimales:** solo cambia la vista; los cálculos siguen en fracciones.

**Ejemplo del profesor** (verificado con SciPy y desde la interfaz):

- Max 10x1 + 15x2: x1 = 400, x2 = 25/2, Z = 8375/2, en 47 pasos.
- Min: x1 = 50/3, x2 = 25/2, Z = 2125/6.

---

## 2. Cómo funciona el backend

### Flujo de una petición

```
POST /api/v1/resolver  (app/api/v1/resolver.py)
  │
  ├─ resolver_simplex_normal(problema)        app/simplex/simplex_normal.py
  │     normalizar → clasificar → si es "extendido" lanza RequiereDosFasesError
  │
  └─ (si lanzó) resolver_dos_fases(problema)  app/simplex/dos_fases.py
        │
        ▼
   Desarrollo(pasos=[PasoMotor…], estado, resultado)      ← datos puros, sin texto
        │
        ▼
   explicar(desarrollo)                       app/simplex/explicador.py
        │   cada PasoMotor → Paso (título, texto, LaTeX, resaltado, tabla)
        ▼
   RespuestaResolver (JSON)  →  el frontend solo la muestra; no calcula nada
```

### Reglas que no se rompen

1. **El motor es código puro.** `app/simplex/` no importa FastAPI ni base de datos.
2. **Fracciones exactas.** Todo se calcula con `fractions.Fraction`; los decimales son solo para mostrar.
3. **Cada paso guarda cómo queda la tabla** (`PasoMotor.tabla`), para que el frontend pueda saltar a cualquier paso sin recalcular.
4. **La tabla es inmutable** (`tabla.py`): cada operación devuelve una copia (`con_fila`, `con_fila_z`, `con_basica`, `sin_fila`, `sin_columnas`).
5. **Los pasos son datos.** `pasos.py` define un dataclass por tipo de paso, y el texto en español se escribe **solo** en `explicador.py`.

### Archivos del motor (`backend/app/simplex/`)

| Archivo | Qué hace |
|---|---|
| `normalizacion.py` | Multiplica por −1 las filas con b < 0 (≤ ↔ ≥) |
| `clasificacion.py` | Simplex normal o extendido, y por qué |
| `forma_extendida.py` | Agrega las variables de cada fila: ≤ → +S; ≥ → −S +A; = → +A. Columnas en orden `x…, S…, A…`. Las S se numeran solo entre las filas ≤ y ≥, y las A entre las ≥ y =. `Agregadas` dice qué recibió cada fila y `base` da la básica inicial |
| `tabla_inicial.py` | Tabla del simplex normal y fila Z `0 − Z` |
| `reglas.py` | Optimalidad, entra, razón, sale, no acotado, óptimos múltiples. Desempate por posición o, con `bland=True`, por menor índice |
| `operaciones.py` | `(1/pivote)·Rp`, `(−v)·Rp' + Ri` y la fila Z. El pivote puede ser negativo **solo si b = 0** (al sacar una artificial) |
| `comprobacion.py` | Comprueba `Zj − Cj = Σ(Cb × columna) − Cj` después de cada iteración |
| `iteracion.py` | Una iteración completa (`ejecutar_iteracion`), `pivotear` (Gauss-Jordan sin prueba de razón), `DetectorCiclos` y `LIMITE_ITERACIONES = 500` |
| `simplex_normal.py` | Simplex normal completo. `iterar_hasta_el_fin` se reutiliza en la Fase 2 |
| `dos_fases.py` | Tabla de Fase 1 (`Max W = −ΣA`), `0 − W` y anulación de artificiales, `iterar_fase_1` (W < 0 → infactible), `sacar_artificiales`, `eliminar_redundantes`, `eliminar_artificiales`, `preparar_fase_2` y `resolver_dos_fases`, que une todo |
| `resultado.py` | Lee el resultado desde la matriz identidad; las artificiales no se reportan |
| `pasos.py` | Tipos de paso y `NombresFilas` (R2 → R2' → R2''; conserva los nombres si se elimina una fila) |
| `explicador.py` | Paso del motor → texto, LaTeX y resaltado que ve el estudiante |

### Números de iteración y fases en los pasos

| Campo | Valor |
|---|---|
| `fase` | `None` en el planteamiento y en el simplex normal; `1` o `2` en Dos Fases |
| `iteracion` | `None` en el planteamiento, en la prueba de optimalidad final y en el cierre de la Fase 1; `0` en la preparación de cada tabla; `1, 2…` en las iteraciones (**se reinicia en la Fase 2**) |

El frontend agrupa con esos dos campos (`frontend/src/features/solucion/agrupar.ts`). Los grupos se llaman «Fase 1 · Tabla inicial», «Fase 1 · Iteración 2», «Fase 1 · Conclusión», «Fase 2 · Iteración 1»… y «Resultado».

### Pasos del motor y su tipo en la API

Los pasos nuevos del Sprint 2 usan tipos que ya estaban en el contrato (`TipoPaso` en `app/schemas/pasos.py`), así que la API no cambió:

| Paso del motor | `tipo` en la respuesta |
|---|---|
| `PasoAnularBasica` | `anular_basica_en_z` |
| `PasoSacarArtificial`, `PasoFinFase1` | `fin_fase_1` |
| `PasoInicioFase2` | `inicio_fase_2` |
| `PasoFilaRedundante`, `PasoCicloBland`, `PasoCasoEspecial` | `caso_especial` |

### Cómo agregar un tipo de paso nuevo

1. Dataclass en `pasos.py`, que herede de `PasoMotor`.
2. Crearlo en el motor, con su `tabla`.
3. Escribir su texto en `explicador.py` y agregarlo al despacho de `explicar_con_tabla`.
4. Si necesita un `TipoPaso` nuevo:
   1. Agregarlo en `app/schemas/pasos.py`.
   2. Regenerar el contrato: `python -m app.scripts.exportar_openapi` (en `backend/`).
   3. Regenerar los tipos del frontend: `npm run generar:tipos` (en `frontend/`).
   4. Agregar su etiqueta en `PanelOperacion.tsx`.

   Si falta alguno de estos pasos, el flujo «Contrato de la API» de CI falla.

---

## 3. Cómo funciona el frontend de la solución

| Archivo (`frontend/src/`) | Qué hace |
|---|---|
| `stores/pasoAPaso.ts` | Puntero del paso a paso (Zustand): `indice`, `total`, movimientos, reproducción y velocidad (`MS_POR_PASO = 2000`) |
| `stores/vista.ts` | Preferencia «Ver decimales» |
| `pages/Solucion.tsx` | Resumen, selector «Paso a paso / Ver todo», botón «Ver decimales». Reinicia el puntero con cada respuesta nueva |
| `features/solucion/VistaPasoAPaso.tsx` | Un paso: tabla (la del paso o la última anterior), panel, registro, grupos plegados, pestañas de fase y controles |
| `features/solucion/ControlesPaso.tsx` | Botones, reproducción automática y atajos ← → (no actúan si el foco está en un campo) |
| `features/solucion/RegistroIteracion.tsx`, `GrupoPlegado.tsx`, `PestanasFase.tsx` | Registro en cascada, acordeón y pestañas |
| `features/solucion/VistaCompleta.tsx` | «Ver todo» |
| `features/solucion/TablaSimplex.tsx` | Tabla con resaltado (columna, fila, pivote) y destello de las celdas que cambian (`anterior`) |
| `features/solucion/numero.ts` | `useMostrarNumero()`: fracción o decimal según la vista |
| `features/modelo/modelo.ts` | Modelo del formulario y `avisoRestriccion` (aviso de artificial y de cambio de signo) |

---

## 4. Decisiones y diferencias con el plan

| Tema | Qué se hizo | Por qué |
|---|---|---|
| Tamaño máximo | **6 variables × 6 restricciones** (antes 20 × 50) | Decisión del equipo del 2026-10-06. Backend y frontend usan `MAX_VARIABLES` y `MAX_RESTRICCIONES` |
| Numeración de H y A | Contadores separados. Ej.: con `=`, `≥`, `≤`, la R3 recibe **H2** | Coincide con el ejemplo del profesor. **Falta confirmarlo con la calculadora de referencia** |
| Artificial básica en 0 | Entra la primera columna no artificial ≠ 0 de su fila (pivote negativo permitido porque b = 0). Si no hay, la fila es redundante y se elimina | Teoría estándar de la Fase 1 |
| Ciclos | Si una base se repite, se cambia a la regla de Bland y se explica | El ejemplo de Beale ciclaba hasta el límite de 500 iteraciones |
| Animación de celdas | Animación CSS (`animate-cambio` en `index.css`) en lugar de la librería Motion | Sin dependencias nuevas; respeta «reducir movimiento» |
| Commits 11–13 del motor del plan | Hechos como `feat(explicador)`, porque los avisos son texto | Ver la tabla del Sprint 2 en `avance.md` |
| Commit 9 del frontend del plan (resumen) | No hizo falta: `ResumenSolucion` existe desde el Sprint 1 | — |

---

## 5. Cómo trabajar

1. **Ramas.** Trabaja en `feature/sprint-N-tema`, creada desde `develop`. Al terminar un bloque, intégrala a `develop`; hasta ahora se hizo con *fast-forward*:

   ```bash
   git switch develop
   git merge --ff-only feature/...
   git push origin develop
   ```

2. **Un cambio por commit.** Mensajes con Conventional Commits en español: ver [CONTRIBUTING.md](../CONTRIBUTING.md). La lista de commits de cada sprint está en `PLAN.md` §18.
3. **Antes de cada commit:**

   ```bash
   # backend/
   ruff check . && ruff format --check . && mypy app tests && pytest
   # frontend/
   npx tsc -b && npm run lint && npm run test && npm run build
   ```

4. **Registro de avance.** Al subir, actualiza [docs/avance.md](avance.md) en su propio commit, `docs: actualizar registro de avance`, con la tabla del sprint, el resumen y el historial.

---

## 6. Lo que falta, en orden

### 6.1 Cerrar el Sprint 2

1. **Tarea del equipo:** meter el ejemplo del profesor (Max y Min) en <https://www.plandemejora.com/calculadora-metodo-simplex-online/> y copiar cada tabla: Cj, Cb, base, b, matriz y fila Z/W.
2. **Commit 15 del motor**, `test(simplex): comparar ejemplo del profesor Max con la referencia`:
   - **Dónde:** en `backend/tests/simplex/test_ejemplo_profesor.py`.
   - **Qué compara:** las tablas que devuelve `resolver_dos_fases` (el `tabla` de los pasos `PasoTablaInicial`, `PasoSolucionActual`, `PasoInicioFase2`…) con las copiadas.
   - **Si algo no coincide:**
     - Revisa primero la **numeración de S y A** (§4).
     - Revisa también el **orden de las columnas**: la referencia podría poner las artificiales en otro lugar.
     - Anota la diferencia en `avance.md` antes de cambiar el motor.
3. **Pasar `develop` a `main`:**
   - Haz un merge, que es el fin de sprint según `CONTRIBUTING.md`.
   - Borra la rama `feature/sprint-2-dos-fases`, en local y en GitHub.
   - Marca el Sprint 2 como ✅ en `avance.md`, en el README y en `PLAN.md` §18.
4. **Opcional, pero recomendado:** `ci: correr Playwright en GitHub Actions`. Las dos pruebas de `frontend/e2e/` hoy solo corren a mano. El flujo debe instalar el backend, ejecutar `npx playwright install --with-deps chromium` y luego `npm run test:e2e`.

### 6.2 Sprint 3 · Exportar e importar

La lista completa de commits está en `PLAN.md` (sección «Sprint 3 · Exportar e importar»). Rama sugerida: `feature/sprint-3-exportar-importar`.

**Lo que ya existe:**

| Pieza | Dónde | Estado |
|---|---|---|
| Esquema del archivo `.simplex.json` | `backend/app/schemas/archivo.py` (`ArchivoSimplex`) | ✅ Listo. Al importar se usa solo `problema` y se vuelve a resolver |
| `POST /api/v1/importar` | `backend/app/api/v1/exportacion.py` | Responde 501. Debe resolver `archivo.problema` igual que `/resolver` |
| `POST /api/v1/exportar/pdf` | `backend/app/api/v1/exportacion.py` | Responde 501. El plan pide ReportLab, que **todavía no está en `pyproject.toml`**: agrégalo en su propio commit `build(backend): …` |
| Guardar y abrir por enlace | `backend/app/api/v1/problemas.py`, `app/db/` | Responde 501. La BD es opcional: sin `DATABASE_URL` debe responder 503 |
| Ejemplos | `GET /api/v1/ejemplos` ✅ y 7 archivos en `backend/app/ejemplos/` | La página `frontend/src/pages/Ejemplos.tsx` está vacía |
| Historial | `frontend/src/pages/Historial.tsx` | Vacía. Se guarda en el navegador (localStorage), sin cuentas |

**Consejos:**

- La lógica que hoy está en `app/api/v1/resolver.py` (probar el simplex normal y, si lanza `RequiereDosFasesError`, usar Dos Fases) conviene moverla a una función, por ejemplo `resolver(problema)` en `app/simplex/`. Así la reutilizan `/importar` y el PDF sin repetirla.
- El PDF debe tener **todos** los pasos. El texto ya viene hecho en la respuesta del explicador; no hay que redactarlo de nuevo.
- Cambiar un endpoint obliga a regenerar `openapi.json` y los tipos del frontend (§2).

### 6.3 Sprint 4 · Entrega

Versión móvil, accesibilidad, manual de usuario, guion de la demo y despliegue en el servidor de la facultad ([docs/despliegue.md](despliegue.md)).

### 6.4 Pendientes que no son código

- [ ] Tablas de la calculadora de referencia (§6.1).
- [ ] Confirmar con el profesor la numeración de holguras y artificiales.
- [ ] Datos del servidor de la facultad: Docker o Python, BD, dominio, HTTPS y tipo de acceso. Si solo acepta PHP, el backend no corre allí.
- [ ] Acta del proyecto: hay un borrador en Word en la carpeta del proyecto (no está en el repositorio).

---

## 7. Problemas conocidos al trabajar en Windows

| Problema | Solución |
|---|---|
| `npx playwright install chromium` falla si la red bloquea `cdn.playwright.dev` | Usa el Chrome instalado: crea un `playwright.local.config.ts` (sin subirlo) con `use: { channel: 'chrome' }` en el proyecto y ejecuta `npx playwright test -c playwright.local.config.ts` |
| Los puertos 8000 o 5173 están ocupados por otro proyecto | Levanta la API con `--port 8010` y Vite con `API_PROXY_TARGET=http://127.0.0.1:8010 npm run dev -- --port 5180`. Para las pruebas de punta a punta: `PUERTO_API=8010 PUERTO_WEB=5180 npm run test:e2e` |
| Las pruebas de punta a punta fallan por tiempo (30 s) sin que nada esté roto | El equipo está cargado y Playwright abre un navegador por trabajador. Repite con `npx playwright test --workers=2` |
| En la configuración de Playwright, la ruta `.venv\Scripts\python.exe` falla si el comando pasa por bash | Usa la ruta absoluta entre comillas: `path.resolve('../backend/.venv/Scripts/python.exe')` |
| Prettier reformatea archivos enteros | El proyecto **no** usa Prettier; no lo ejecutes. El frontend sigue el estilo existente (comillas simples, sin punto y coma, unos 100 caracteres por línea) |
| Python en Windows escribe con CRLF | Escribe los archivos con `newline="\n"` o en bytes. `.gitattributes` normaliza a LF |
| mypy marca `comparison-overlap` en pruebas como `x == (1, -1)` | Compara con `Fraction(-1)`, no con `int` |
| Ruff apunta a Python 3.11 | Sin sintaxis 3.12+ (por ejemplo `def f[T](…)`), aunque tengas Python 3.14 |
