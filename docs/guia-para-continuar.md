# Guía para continuar el proyecto

Para quien retome el trabajo (una persona del equipo o su asistente de IA). Explica qué está hecho, cómo funciona el código, qué se decidió y qué falta, en orden.

**Escrita el:** 2026-10-07 · **Última revisión:** 2026-10-21 · **Rama de trabajo:** `develop` (todo lo de esta guía ya está ahí)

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
| 2 · Dos Fases | ✅ Completo |
| 3 · Exportar e importar | ✅ Completo |
| 4 · Entrega | ✅ Completo (2026-11-01): publicado y etiquetado `v1.0.0` |

**Pruebas:** backend 310 · frontend 195 · punta a punta (Playwright) 5. Todas pasan y GitHub Actions
está en verde.

**En línea:** <https://metodo-simplex-calculadora.vercel.app> (Vercel desde `main` + Neon).
`develop` suele ir por delante: publicar es una decisión aparte.

**Qué funciona hoy:**

- **Calculadora** (`/calculadora`): tamaño (hasta **6 variables y 6 restricciones**), Max o Min con
  interruptor, y el modelo con `≤`, `≥` e `=` elegidos con botones. Atajos para cargar ejemplos e
  *Importar JSON*. Laterales con «Cómo se usa», conceptos clave y animaciones (solo desde 1360 px).
- **Validación de la entrada, en los dos lados** (§4): no entran letras, ningún número pasa de
  **9 cifras** y no se resuelve un modelo con todo en cero.
- **`POST /api/v1/resolver`** resuelve cualquier problema:
  - **Simplex normal:** todas las restricciones `≤` con lados derechos ≥ 0.
  - **Dos Fases:** si hay alguna `≥` o `=`.
  - **Estados:** óptimo, óptimos múltiples, no acotado e infactible.
  - **Casos especiales:** restricción redundante, artificial que queda en la base con valor 0,
    solución degenerada y ciclos (regla de Bland).
- **Solución** (`/solucion`): modo **paso a paso** (una operación a la vez, con recorrido de fases,
  registro de la iteración, acordeón y barra flotante de controles) y **Ver todo**. *Ver decimales*
  solo cambia la vista. Se puede **editar el modelo** sin salir de la pantalla.
- **Exportar e importar:** `.simplex.json`, **PDF** (con el logo de la facultad y «Página X de N» en
  cada hoja), *Compartir enlace* (necesita base de datos) e *Imprimir*.
- **Ejemplos** (`/ejemplos`), **Historial** en el navegador (`/historial`) y **Nosotros**
  (`/nosotros`) con el equipo, el docente y el aviso de proyecto sin fines de lucro.
- **Medición de visitas y privacidad:** Vercel Web Analytics cuenta las visitas **sin cookies**
  y sin identificar a nadie; el identificador de un enlace compartido se enmascara antes de
  salir del navegador (`lib/analitica.ts`). La página **Privacidad** (`/privacidad`, enlazada
  en el pie) explica qué se mide, qué no y quién lo ve.
- **La tabla va como la pidió el profesor:** `Base · Cb · b(X₀) · variables`, con las holguras y
  excesos llamados **H** (§4).

**Ejemplo del profesor** (verificado con SciPy, desde la interfaz y contra la calculadora de
referencia):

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
| `forma_extendida.py` | Agrega las variables de cada fila: ≤ → +H; ≥ → −H +A; = → +A. Columnas en orden `x…, H…, A…`. Las H se numeran solo entre las filas ≤ y ≥, y las A entre las ≥ y =. `Agregadas` dice qué recibió cada fila y `base` da la básica inicial |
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

## 3. Cómo funciona el frontend

**El frontend no calcula nada:** muestra la `RespuestaResolver` que devuelve `POST /resolver`.

### Estado

| Archivo (`frontend/src/`) | Qué guarda |
|---|---|
| `stores/modelo.ts` | El modelo del formulario, el objetivo y la última respuesta |
| `stores/pasoAPaso.ts` | Puntero del paso a paso: `indice`, `total`, movimientos, reproducción y velocidad (`MS_POR_PASO = 2000`) |
| `stores/vista.ts` | Preferencia «Ver decimales» |

### La calculadora

| Archivo | Qué hace |
|---|---|
| `pages/Calculadora.tsx` | Arma la pantalla: atajos, formulario y laterales |
| `features/modelo/PasoTamano.tsx` | Tamaño del modelo y objetivo; solo cifras, campos vacíos al empezar |
| `features/modelo/FormularioModelo.tsx` · `EditorModelo.tsx` | La cuadrícula de coeficientes, con React Hook Form y Zod |
| `features/modelo/CampoFraccion.tsx` | Cada celda: filtra lo que se escribe y muestra por qué falla |
| `features/modelo/fraccion.ts` | `sePuedeEscribir`, `motivoInvalido`, `MAX_CIFRAS`, y fracción ↔ decimal |
| `features/modelo/reglas.ts` | Reglas del modelo entero (hoy: no todo en cero) |
| `features/modelo/esquema.ts` | El esquema de Zod; usa `motivoInvalido` para que el aviso sea el mismo |
| `features/modelo/useResolverYMostrar.ts` | Resolver, guardar en el historial y abrir la solución |
| `features/modelo/laterales/` | «Cómo se usa», conceptos, el cubo y el carrusel de pasos (solo CSS) |

### La solución

| Archivo | Qué hace |
|---|---|
| `pages/Solucion.tsx` | Resumen, botones, selector «Paso a paso / Ver todo» y edición del modelo. Reinicia el puntero con cada respuesta nueva |
| `features/solucion/VistaPasoAPaso.tsx` | Un paso: tabla (la suya o la última que hubo), panel, registro, grupos plegados y controles |
| `features/solucion/Recorrido.tsx` | La fila de chips con las fases y las iteraciones (reemplazó a las pestañas de fase) |
| `features/solucion/ControlesPaso.tsx` | Barra flotante: botones, reproducción, barra de avance y atajos ← → (no actúan si el foco está en un campo) |
| `features/solucion/GrupoPlegado.tsx` | Acordeón: solo un grupo abierto a la vez, con animación; cerrado va `inert` |
| `features/solucion/TablaSimplex.tsx` | La tabla, con resaltado (columna, fila, pivote) y destello de las celdas que cambian |
| `features/solucion/PanelOperacion.tsx` · `RegistroIteracion.tsx` | El texto de la operación con su fórmula, y lo ya hecho en la iteración |
| `features/solucion/numero.ts` | `useMostrarNumero()`: fracción o decimal según la vista |
| `features/solucion/BotonesExportar.tsx` · `CompartirEnlace.tsx` | JSON, PDF y enlace compartido |

### Lo común

| Archivo | Qué hace |
|---|---|
| `components/layout/Layout.tsx` | Encabezado oscuro con el logo de la Uleam y pie en cuatro columnas |
| `components/Confirmacion.tsx` | El «¿seguro?» en tarjeta, en vez del cuadro del navegador |
| `lib/api/cliente.ts` | Todas las llamadas a la API y `ErrorApi` |
| `lib/api/esquema.d.ts` | **Generado** desde `openapi.json`; no se edita a mano |
| `lib/proyecto.ts` | Universidad, asignatura, docente, autores y el aviso de sin fines de lucro |
| `lib/historial.ts` | El historial del navegador (localStorage, máximo 20) |
| `lib/titulo.ts` | El título de la pestaña de cada pantalla |
| `lib/analitica.ts` | Enmascara el enlace compartido antes de contar la visita (`beforeSend`) |
| `pages/Privacidad.tsx` | Qué se mide y qué no; se enlaza desde el pie |

---

## 4. Decisiones que conviene conocer

| Tema | Qué se hizo | Por qué |
|---|---|---|
| **Orden de la tabla** | `Base · Cb · b(X₀) · variables` | Lo pidió el profesor al revisar el prototipo (2026-10-14) |
| **Nombre de las holguras** | **H**, no S, tanto para la holgura de `≤` como para el exceso de `≥` | Igual que en clase. Si alguna vez se quiere S para el exceso, hay que separarlos y cambia la numeración |
| **Tamaño máximo** | 6 variables × 6 restricciones (`MAX_VARIABLES`, `MAX_RESTRICCIONES`) | Decisión del equipo del 2026-10-06 |
| **9 cifras por número** | `MAX_CIFRAS`, y el tipo `FraccionDeEntrada` **solo** en `schemas/problema.py` | Límite de presentación, aprobado por el profesor: con más, la tabla no entra en el PDF y «Ver decimales» redondea. Lo que sale del motor usa `Fraccion`, sin tope, porque al pivotar las fracciones crecen solas y recortarlas sería un error de cálculo |
| **Nada en cero** | `validar_que_no_sea_todo_cero` y `reglas.ts` | Con la función objetivo en cero, Z vale 0 siempre; con una restricción en cero, esa fila no dice nada |
| **Validar en los dos lados** | Cada regla está en el backend y en el frontend | A `POST /resolver` se llega sin pasar por la pantalla: la del backend es la que manda; la del frontend avisa antes de enviar |
| **Numeración de H y A** | Contadores separados. Ej.: con `=`, `≥`, `≤`, la R3 recibe **H2** | Coincide con el ejemplo del profesor y con la calculadora de referencia |
| **Artificial básica en 0** | Entra la primera columna no artificial ≠ 0 de su fila (pivote negativo permitido porque b = 0). Si no hay, la fila es redundante y se elimina | Teoría estándar de la Fase 1 |
| **Ciclos** | Si una base se repite, se cambia a la regla de Bland y se explica | El ejemplo de Beale ciclaba hasta el límite de 500 iteraciones |
| **Animaciones** | Solo CSS, y quietas con «reducir movimiento» | Sin dependencias nuevas |
| **Dependencias y seguridad** | El frontend se instala con `npm ci` desde `package-lock.json`: la misma versión exacta en todas partes. El backend declara solo mínimos (`fastapi>=0.115`…) y **no tiene lock**: cada despliegue instala lo más nuevo que haya ese día | Repaso del 2026-11-21: de 20 avisos de `npm audit` a 4, y **0 en lo que llega al navegador**. `shadcn` pasó a `devDependencies` porque de él solo se usa la hoja de estilos (`@import "shadcn/tailwind.css"`), no se importa en ningún `.tsx`. La contrapartida del backend sin lock es que local y producción pueden no coincidir y una versión rota entraría sola; a cambio, los parches de seguridad llegan sin tocar nada |
| **El diálogo de confirmación no usa `<dialog>`** | `components/Confirmacion.tsx` maneja foco, Esc y tabulador | jsdom no implementa `showModal()` y las pruebas no podrían abrirlo |

---

## 5. Cómo trabajar

1. **Ramas.** Trabaja en `feature/sprint-N-tema`, creada desde `develop`, y vuelve a `develop`
   **con Pull Request**:

   ```bash
   git switch develop && git pull
   git switch -c feature/sprint-4-lo-que-sea
   # …trabajo…
   git push -u origin feature/sprint-4-lo-que-sea
   gh pr create --base develop
   gh pr merge <n> --rebase      # con rebase: develop queda lineal, sin commits de merge
   ```

2. **Publicar en `main` es otra decisión.** Se hace con `--ff-only` para que las dos ramas queden
   en el mismo commit:

   ```bash
   git switch main && git pull && git merge --ff-only develop && git push
   ```

   > **Ojo con Vercel:** rechaza el despliegue si el último commit de `main` lo firma alguien sin
   > acceso al proyecto («Git author … must have access»). Hoy solo Angel17jc lo tiene.

3. **Un cambio por commit.** Conventional Commits en español: ver [CONTRIBUTING.md](../CONTRIBUTING.md).
4. **Antes de cada commit:**

   ```bash
   # backend/
   ruff check . && ruff format --check . && mypy app tests && pytest
   # frontend/
   npx tsc -b && npm run lint && npm run test && npm run build
   ```

5. **Si cambias un esquema de la API:** `python -m app.scripts.exportar_openapi` y después
   `npm run generar:tipos`. El flujo «Contrato de la API» falla si quedan desactualizados.
6. **Registro de avance.** Al subir, actualiza [docs/avance.md](avance.md) en su propio commit,
   `docs: actualizar registro de avance`.
7. **Revisar las dependencias de vez en cuando.** No hace falta instalar nada:

   ```bash
   # frontend/ — lo primero tiene que dar cero: es lo que llega al navegador
   npm audit --omit=dev
   npm audit
   # backend/ — pip-audit se ejecuta con uvx, sin instalarlo
   .venv/Scripts/python.exe -m pip freeze | grep -v "^backend @" > paquetes.txt
   uvx pip-audit --no-deps -r paquetes.txt && rm paquetes.txt
   ```

   Último repaso: **2026-12-03**. `npm audit` da **0**: se cerraron los avisos del CLI de
   `shadcn` (`minimatch` y uno crítico de `cross-spawn`) subiendo `shadcn` a 4.24.0 con
   `npm audit fix`. Las alertas de Dependabot están activadas, pero un aviso recién publicado
   puede tardar en aparecer ahí: `npm audit` lo ve antes.

---

## 6. Lo que falta

**Los cuatro sprints están cerrados** y la versión `v1.0.0` está publicada. Lo que queda es
opcional: nada de esto bloquea la entrega.

### 6.1 Para la entrega

Nada pendiente. El guion de la sustentación está en [docs/demo.md](demo.md) y la etiqueta `v1.0.0`
apunta al commit publicado en `main` el 2026-11-01.

### 6.2 Opcionales, por valor

| Qué | Por qué |
|---|---|
| `ci: correr Playwright en GitHub Actions` | Las 5 pruebas de punta a punta hoy solo corren a mano. El flujo debe instalar el backend, ejecutar `npx playwright install --with-deps chromium` y después `npm run test:e2e` |
| `test(frontend): flujo completo en móvil con Playwright` | El diseño ya se probó a 390 px a mano, pero no hay prueba que lo fije |
| `test(simplex): comparar el ejemplo del profesor con la referencia` | Se comparó **a mano** el ejercicio que probó el profesor (Max x1 + 2x2) y coincidió tabla por tabla. Falta dejarlo como prueba automática, idealmente con el 10x1 + 15x2 |
| `perf(simplex): aligerar la respuesta de un 6 × 6` | Un 6 × 6 genera ~80 KB de JSON. No molesta hoy; medir antes de tocar nada |
| Servidor de la facultad | Solo si dan los datos: ver [docs/despliegue.md](despliegue.md) |

### 6.3 Pendientes que no son código

- [ ] Invitar a **AntonioMedranda10** al proyecto de Vercel (Settings → Members). Sin eso sus
      commits no generan vista previa ni despliegan.
- [x] ~~Decidir qué pasa con la rama `feature/sprint-4-columnas-tabla`~~: descartada y borrada el
      2026-10-25. Solo se rescató su corrección de «Cj fi» en el PDF.
- [x] ~~Borrar las ramas ya integradas en GitHub~~: hecho el 2026-11-01. En el repositorio solo
      quedan `develop` y `main`.
- [ ] Invitar también a **YeikerLopez** al proyecto de Vercel: sus PR fallan por lo mismo.
- [ ] Acta del proyecto: hay un borrador en Word en la carpeta del proyecto (no está en el
      repositorio).

---

## 7. Problemas conocidos al trabajar en Windows

| Problema | Solución |
|---|---|
| Las 24 pruebas del frontend fallan a la vez con «Vitest failed to find the current suite» o «Cannot read properties of undefined (reading `config`)» | No está roto nada: **corre `npm run test` desde PowerShell, no desde Git Bash**. Con la unidad en minúscula (`c:\`) Vite resuelve otra ruta y carga dos copias de `vitest`, así que el archivo de setup pierde el contexto. Pasa solo con `environment: jsdom` más `setupFiles` |
| El `build` hecho desde Git Bash deja en el CSS fuentes con rutas de tu disco (`url(../../../../C:/…/node_modules/…woff2)`) en vez de `/assets/…` | Mismo origen que el anterior: la letra de la unidad en minúscula. **Construye desde PowerShell** cuando vayas a comparar o revisar el resultado; desde ahí el CSS sale igual en cada build. No afecta a producción: Vercel construye en Linux |
| Actualizas dependencias desde Windows y CI falla con «Missing: … from lock file» | npm deja fuera del lock paquetes opcionales de otras plataformas cuando actualiza sobre un `node_modules` ya instalado. Regenera el lock entero: `rm -rf node_modules package-lock.json && npm install`, y compruébalo con `npm ci` antes de subir |
| `npx playwright install chromium` falla si la red bloquea `cdn.playwright.dev` | Usa el Chrome instalado: crea un `playwright.local.config.ts` (sin subirlo) con `use: { channel: 'chrome' }` en el proyecto y ejecuta `npx playwright test -c playwright.local.config.ts` |
| Los puertos 8000 o 5173 están ocupados por otro proyecto | Levanta la API con `--port 8010` y Vite con `API_PROXY_TARGET=http://127.0.0.1:8010 npm run dev -- --port 5180`. Para las pruebas de punta a punta: `PUERTO_API=8010 PUERTO_WEB=5180 npm run test:e2e` |
| Las pruebas de punta a punta fallan por tiempo (30 s) sin que nada esté roto | El equipo está cargado y Playwright abre un navegador por trabajador. Repite con `npx playwright test --workers=2` |
| En la configuración de Playwright, la ruta `.venv\Scripts\python.exe` falla si el comando pasa por bash | Usa la ruta absoluta entre comillas: `path.resolve('../backend/.venv/Scripts/python.exe')` |
| Cambias algo del backend y la API sigue respondiendo lo de antes | Si lo levantaste con `uvicorn --reload`, su proceso hijo puede arrancar con el Python **global** —que tiene otra copia del paquete instalada— en vez del `.venv`. Levántalo sin `--reload` y reinícialo a mano al cambiar el backend |
| Prettier reformatea archivos enteros | El proyecto **no** usa Prettier; no lo ejecutes. El frontend sigue el estilo existente (comillas simples, sin punto y coma, unos 100 caracteres por línea) |
| Python en Windows escribe con CRLF | Escribe los archivos con `newline="\n"` o en bytes. `.gitattributes` normaliza a LF |
| mypy marca `comparison-overlap` en pruebas como `x == (1, -1)` | Compara con `Fraction(-1)`, no con `int` |
| Ruff apunta a Python 3.11 | Sin sintaxis 3.12+ (por ejemplo `def f[T](…)`), aunque tengas Python 3.14 |
