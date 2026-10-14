# Rediseño visual «Grafito»

Encargo del líder del equipo (Luis Antonio Medranda Flores) para **Angel Josué Conforme Anchundia**. Cambia **solo el aspecto** del frontend: colores, tipografía y la disposición de las pantallas. **No cambia el motor, la API ni lo que hace cada botón.**

> **Si eres una IA:** lee este documento completo y [AGENTS.md](../../AGENTS.md) antes de tocar código. Sigue los commits de la §8 en orden, uno por uno, y comprueba el criterio de la §9 al final.

## 1. Material de referencia (en esta carpeta)

| Archivo | Qué es |
|---|---|
| [solucion.html](solucion.html) | Maqueta de la pantalla **Solución · Paso a paso**. Ábrela en el navegador (doble clic). |
| [calculadora.html](calculadora.html) | Maqueta de la pantalla **Calculadora**. |
| [solucion.png](solucion.png), [calculadora.png](calculadora.png) | Capturas a 1440 px de ancho. |
| [solucion-movil.png](solucion-movil.png) | Cómo se acomoda la Solución en un teléfono (390 px). |

Las maquetas son HTML estático: los botones no hacen nada y los datos son los del ejemplo del profesor, en el paso 12 (Fase 1 · Iteración 1 · Prueba de razón). Sirven para copiar **medidas, colores, radios y espacios exactos**: los valores de este documento salen de ahí.

## 2. Qué se mantiene igual

- Todas las funciones actuales, con la misma lógica y los mismos stores:
  - Calculadora: importar JSON, avisos de variable artificial, validación con Zod.
  - Solución:
    - **El acordeón de grupos plegados** (`GrupoPlegado.tsx`, PR #2): un solo grupo abierto a la vez, con animación. **Se mantiene con su comportamiento; solo cambia el estilo** (§5, punto 4).
    - **Paso a paso / Ver todo** y **Ver decimales**.
    - Exportar JSON y PDF, compartir enlace y "volver a abrir el último problema".
    - Pestañas de fase y registro de la iteración.
    - Controles: Inicio, Anterior, Siguiente, Siguiente iteración, Reproducir con velocidad, teclas ← → y barra de avance.
  - Páginas Ejemplos e Historial.
- El orden de la tabla que pidió el profesor: **Base · Cb · b(X₀) · x… · H… · A…**, con holguras y excesos llamados **H** (ya está en `develop`, no lo cambies).
- El pie con los autores (`Autores.tsx`) y el indicador de la API (`EstadoApi.tsx`): se mantienen, solo con los colores nuevos.

## 3. Paleta

Blanco de fondo, **grafito** como color principal y **mostaza** como segundo color. Nada más: los estados "hecho" y "óptimo" también usan grafito, no verde.

| Token | Hex | Uso |
|---|---|---|
| `fondo` | `#FFFFFF` | Fondo de la página y del interior de las tarjetas (filas de la prueba de razón, campos) |
| `tarjeta` | `#F7F7F8` | Tarjetas grandes (tabla, panel, registro, calculadora) y el menú tipo píldora |
| `suave` | `#ECEDEF` | Fondo del resumen, fila que sale, chips completados del recorrido, interruptores |
| `linea` | `#EEEFF1` | Líneas entre filas de la tabla |
| `borde` | `#E4E5E8` | Bordes de campos y separadores |
| `tinta` | `#25272B` | Texto principal, barra flotante de controles, barra de acción de la calculadora, botón primario oscuro |
| `cuerpo` | `#4A4E56` | Texto de párrafos |
| `texto-2` | `#5A5E66` | Texto secundario |
| `apagado` | `#656971` | Texto terciario (Cb, etiquetas pequeñas). Es el gris más claro permitido **para texto**: pasa 4.5:1 también sobre `tarjeta`, `suave` y `mostaza-suave` (el `#71757D` de las maquetas solo pasaba sobre blanco) |
| `tenue` | `#9EA1A8` | **Solo** bordes punteados y elementos pendientes decorativos, nunca texto que haya que leer |
| `grafito` | `#4A4E57` | Color principal: chip actual del recorrido, pivote, botones seleccionados, ✓ |
| `grafito-texto` | `#3E4249` | Texto en color principal (fila W, nombre de la fila que sale, avisos) |
| `grafito-oscuro` | `#2E3138` | Hover del color principal |
| `mostaza` | `#E2C36E` | Segundo color: logo, botón **Siguiente** y **Resolver paso a paso** sobre fondo oscuro |
| `mostaza-suave` | `#F7E9C4` | Columna que entra en la tabla y su leyenda; chips de ejemplos |

Sombras (con `tinta` y transparencia):

| Elemento | Sombra |
|---|---|
| Tarjeta de la tabla | `0 20px 40px -28px rgba(37,39,43,.35)` |
| Menú tipo píldora | `0 2px 10px -4px rgba(37,39,43,.15)` |
| Barra flotante de controles | `0 18px 40px -16px rgba(37,39,43,.55)` |

## 4. Tipografía y forma

| Qué | Valor |
|---|---|
| Texto e interfaz | **Figtree** (400, 500, 600, 700, 800). Reemplaza a Geist |
| Números, fórmulas, tabla, campos | **JetBrains Mono** (400, 500, 700) |
| Título de página | 36–40 px, peso 800 |
| Título de tarjeta | 18–24 px, peso 800 |
| Texto | 15 px, interlineado 1.55 |
| Radios | Tarjetas grandes 26–28 px; tarjetas internas y filas 14–18 px; campos 14 px con borde de 2 px; botones y chips `999px` (píldora) |
| Ancho del contenido | Solución 1240 px; Calculadora 880 px; márgenes laterales 32 px (16 px en teléfono) |
| Altura mínima de botones y campos | 44 px |

Instala las fuentes con Fontsource (como se hizo con Geist), en su propio commit `build(frontend): …`:
`@fontsource-variable/figtree` y `@fontsource-variable/jetbrains-mono`.

## 5. Estructura de la pantalla Solución

De arriba hacia abajo (ver [solucion.png](solucion.png)):

1. **Encabezado.** Logo (cuadro mostaza de 38 px con "Σ", radio 12 px) y "Simplex Paso a Paso" en 19 px y peso 800. A la derecha, **menú tipo píldora** con fondo `tarjeta` y sombra: Calculadora · **Solución** · Ejemplos · Historial. El enlace activo va en fondo `tinta` con texto blanco. *Nuevo:* el enlace **Solución** lleva a `/solucion`, que ya ofrece volver a abrir el último problema.
2. **Resumen** (`ResumenSolucion.tsx`). Bloque `suave` con radio 28 px, en tres partes:
   - A la izquierda, la etiqueta píldora "Maximizar · Dos Fases", el título y el modelo en mono.
   - Al centro, una tarjeta `tarjeta` con "Resultado óptimo", **Z** grande en mono y los valores.
   - A la derecha, los botones **Exportar PDF** (oscuro) y **Compartir enlace** (claro).

   **Exportar JSON**, **Editar datos**, **Paso a paso / Ver todo** y **Ver decimales** van en una fila de botones píldora debajo del resumen. Los estados infactible y no acotado muestran "Sin solución óptima" en lugar de Z.
3. **Recorrido** (*componente nuevo*; **no reemplaza al acordeón**, va además de él). Es una fila de chips píldora, que se acomoda en varias líneas si no cabe:
   - Etiquetas en mayúsculas "FASE 1" y "FASE 2", separadas por una línea corta. Esto reemplaza a `PestanasFase.tsx`.
   - Los grupos ya pasados van en `suave`, con un punto `grafito`.
   - El grupo actual va en `grafito`, con texto blanco y peso 700.
   - Los grupos que siguen van con borde punteado `tenue` y texto `texto-2`.
   - Al pulsar un chip se va al primer paso de ese grupo (`irA`), y el chip actual lleva `aria-current="step"`.
   - En el simplex normal no hay fases: solo se muestran los chips.
4. **Acordeón de grupos** (`GrupoPlegado.tsx` y `VistaPasoAPaso.tsx`; **se mantiene tal como funciona hoy**).
   - **Dónde va:** los grupos anteriores al actual, entre el recorrido y la tabla; los siguientes, entre las tarjetas de abajo y la barra de controles.
   - **Cada grupo:** tarjeta `tarjeta` con radio 18 px, separadas 8 px.
   - **Encabezado (botón):** 52 px de alto con flecha › que gira 90° al abrir (en `grafito` si está abierto, `apagado` si no), el título en peso 700 y "(N pasos)" en `apagado`.
   - **Al abrirlo:** la lista de pasos lleva una línea `linea` arriba, cada paso es un botón de 40 px ("1. Modelo original") en `texto-2`, y al pulsarlo lleva a ese paso.
   - **No cambia:** un solo grupo abierto a la vez, la animación de altura y opacidad, `aria-expanded`, `inert` al estar cerrado, y que al cambiar de grupo se cierre solo.
5. **Tabla** (`TablaSimplex.tsx`). Tarjeta `tarjeta`, radio 28 px, con sombra:
   - **Encabezado de la tarjeta:** "Iteración 1 · tabla actual" y una leyenda con tres marcas: entra (cuadro `mostaza-suave`), sale (cuadro `suave`) y pivote (círculo `grafito`).
   - **Columna que entra:** fondo `mostaza-suave` de arriba abajo, con las esquinas redondeadas arriba y abajo.
   - **Fila que sale:** fondo `suave`.
   - **Pivote:** círculo `grafito` de 40 px con el número en blanco y negrita. Mantén el texto oculto " (pivote)" para lectores de pantalla y `data-resaltado="pivote"`.
   - **Separaciones:** una línea `borde` a la izquierda de **b(X₀)** y otra a la izquierda de la primera variable.
   - **Fila W o Zj − Cj:** en `grafito-texto` y negrita.
   - **Números:** en JetBrains Mono, centrados.
   - **Lo que no cambia:** el destello de celdas que cambian (`animate-cambio`) se mantiene, y la tabla se desplaza horizontalmente dentro de su tarjeta si no cabe.
6. **Debajo de la tabla, dos tarjetas lado a lado** (una sola columna en teléfono):
   - **Panel de la operación** (`PanelOperacion.tsx`):
     - Etiqueta "PASO 12 · PRUEBA DE RAZÓN" en `grafito-texto`, 13 px y peso 700.
     - Título en 24 px y peso 800, y luego el texto.
     - La prueba de razón va como filas `fondo` con radio 14 px (cálculo a la izquierda, resultado a la derecha). La fila menor va en `suave` y en negrita.
     - Las operaciones de fila (antes / suma / después) y las fórmulas KaTeX se mantienen, con estos colores.
   - **"Esta iteración"** (`RegistroIteracion.tsx`):
     - Lista con un círculo de 26 px por paso: ✓ (`suave`) en los hechos, el número en `grafito` en el actual y borde punteado en los pendientes.
     - Pulsar un paso lleva a él, como hoy.
7. **Controles** (`ControlesPaso.tsx`). Es una **barra flotante centrada** en `tinta`, con forma de píldora y la sombra de la §3:
   - Contiene, en orden: Inicio, ‹ (Anterior), "12 de 47", **Siguiente ›** (botón mostaza), Sig. iteración y ▶ (Reproducir/Pausar).
   - La velocidad y la barra de avance van dentro de la misma barra. La barra de avance va en mostaza sobre `rgba(255,255,255,.15)`, de 4 px de alto.
   - Queda `sticky` abajo (`bottom: 16px`).
   - En teléfono ocupa todo el ancho y los botones se acomodan en dos líneas.
   - Los botones de solo icono llevan `aria-label` ("Anterior", "Reproducir"…), con los mismos nombres que hoy.

**Ver todo** (`VistaCompleta.tsx`) usa las mismas tarjetas y colores, con los grupos uno debajo del otro y sin barra de controles.

## 6. Estructura de la pantalla Calculadora

Ver [calculadora.png](calculadora.png). Va en una sola columna centrada de 880 px:

1. **Encabezado:** el mismo de la Solución, con "Calculadora" activo.
2. **Bienvenida centrada:** "¿Qué quieres resolver hoy?" en 40 px y peso 800, y una línea de texto. Debajo, "o empieza con" y **chips de ejemplos** (`mostaza-suave`): Ejemplo del profesor · Dos Fases al minimizar · Infactible. Resuelven el ejemplo igual que el botón **Resolver** de la página Ejemplos (reutiliza esa lógica).
3. **Tarjeta de tamaño y objetivo:**
   - A la izquierda, **Variables** y **Restricciones** (los campos de `PasoTamano.tsx`).
   - A la derecha, un **interruptor Maximizar / Minimizar** de dos botones píldora (`PasoObjetivo.tsx`, que hoy es un `<select>`). Usa botones con `aria-pressed`, o un grupo de radio.
   - El botón **Generar modelo** se mantiene en esta tarjeta, porque los campos de tamaño empiezan vacíos.
4. **Tarjeta "Función objetivo":** `Z =`, en `grafito-texto` y negrita, con los campos.
5. **Tarjeta "Restricciones"** (`EditorModelo.tsx`). Cada restricción es una fila `fondo` con radio 18 px:
   - "R1", los coeficientes y el lado derecho.
   - El **signo se elige con tres botones** (≤ ≥ =) en un grupo; el elegido va en `tinta` con texto blanco. Esto reemplaza al `<select>`. Debe ser accesible: `role="radiogroup"` con `aria-label="Signo de la restricción N"` y cada botón con `role="radio"` y `aria-checked`, o `<input type="radio">` estilizados.
   - El aviso de variable artificial va debajo de la fila, en `grafito-texto`, 13 px y peso 600.
   - Al final: "x₁, x₂ ≥ 0 · un campo vacío vale 0 · acepta 0.5 y 3/4".
   - Los campos con error siguen marcándose (borde y fondo de error). Para el error usa un tono rojo apagado, `#B4483C`, que solo aparece en errores.
6. **Barra de acción** en `tinta`, en forma de píldora:
   - A la izquierda, "Se resolverá con **Dos Fases**" o "con **simplex normal**", según los signos. Es la misma regla que ya usa `avisoRestriccion`.
   - A la derecha, **Importar JSON** y **Limpiar** como texto, y **Resolver paso a paso** en mostaza.

## 7. Ejemplos, Historial y estados vacíos

Aplica la misma paleta, tipografía y tarjetas, sin cambiar su estructura. Las listas van como tarjetas `tarjeta` con radio 18 px, y los botones "Abrir" como píldoras.

## 8. Commits, en orden

Rama: `feature/sprint-4-rediseno-grafito`, desde `develop`.

| # | Commit |
|---|---|
| 1 | `build(frontend): agregar las fuentes Figtree y JetBrains Mono` |
| 2 | `feat(frontend): definir la paleta Grafito como colores de Tailwind` (tokens de la §3 en `@theme` de `index.css`; quita Geist) |
| 3 | `feat(frontend): rediseñar el encabezado y el pie` |
| 4 | `feat(frontend): rediseñar la calculadora en una sola columna` |
| 5 | `feat(frontend): elegir Maximizar o Minimizar con un interruptor` |
| 6 | `feat(frontend): elegir el signo de cada restricción con botones` |
| 7 | `feat(frontend): agregar atajos a los ejemplos en la calculadora` |
| 8 | `feat(frontend): mostrar en la barra de acción con qué método se resolverá` |
| 9 | `feat(frontend): rediseñar el resumen de la solución` |
| 10 | `feat(frontend): agregar el recorrido de fases e iteraciones` |
| 11 | `feat(frontend): aplicar el rediseño al acordeón de grupos plegados` (solo estilo; el comportamiento no cambia) |
| 12 | `feat(frontend): rediseñar la tabla simplex` |
| 13 | `feat(frontend): rediseñar el panel de la operación y el registro de la iteración` |
| 14 | `feat(frontend): llevar los controles del paso a paso a una barra flotante` |
| 15 | `feat(frontend): aplicar el rediseño a Ver todo, Ejemplos e Historial` |
| 16 | `fix(frontend): revisar contraste, foco visible y teléfono del rediseño` |
| 17 | `test(frontend): actualizar las pruebas de Playwright al rediseño` |
| 18 | `docs: actualizar registro de avance` |

Reglas del repositorio, en [AGENTS.md](../../AGENTS.md):
- Un cambio por commit.
- Si un `feat` rompe una prueba existente, la prueba se ajusta en ese mismo commit.
- Antes de cada commit: `npx tsc -b && npm run lint && npm run test && npm run build`.
- **No ejecutes Prettier.**

### Pruebas que van a cambiar

- **Signo de cada restricción:** `Calculadora.test.tsx` usa `getByRole('combobox', { name: 'Signo de la restricción N' })` y `e2e/profesor.spec.ts` usa `getByLabel('Signo de la restricción N').selectOption(…)`. Con los botones pasan a `getByRole('radio', { name: '≥' })` dentro de `getByRole('radiogroup', { name: 'Signo de la restricción N' })`.
- **Objetivo:** pasa de `combobox 'Objetivo:'` a botones.
- **Acordeón:** sus pruebas actuales (`Solucion.test.tsx`, las que usan `aria-expanded`) **deben seguir pasando sin cambios**.
- **Recorrido:** pruebas nuevas en `Solucion.test.tsx`:
  - el chip actual tiene `aria-current="step"`;
  - pulsar un chip lleva al primer paso de su grupo;
  - las etiquetas FASE 1 y FASE 2 aparecen solo en Dos Fases.
  - **Cuidado con los nombres:** los chips y los encabezados del acordeón tienen textos parecidos ("Tabla inicial"). Dale al recorrido `aria-label="Recorrido"` y busca los chips con `within(...)`.
- **Nombres accesibles:** mantén los nombres de los botones de los controles ("Inicio", "Anterior", "Siguiente", "Siguiente iteración", "Reproducir", "Pausar"). Si el texto visible es "Sig. iteración", pon `aria-label="Siguiente iteración"`. Si el botón "Resolver" de la calculadora pasa a "Resolver paso a paso", ajusta `Calculadora.test.tsx` (los botones "Resolver" de Ejemplos no cambian).

## 9. Criterios de aceptación

- [ ] Calculadora y Solución se ven como [calculadora.png](calculadora.png) y [solucion.png](solucion.png) a 1440 px: colores, tipografía, radios, espacios y orden de los bloques.
- [ ] Solo se usan los colores de la §3 (más el rojo de error). No quedan clases `slate-*`, `amber-*`, `sky-*` ni `emerald-*` en `frontend/src`.
- [ ] Todas las funciones de la §2 siguen funcionando, **incluido el acordeón** (un solo grupo abierto, con animación).
- [ ] La tabla respeta el orden Base · Cb · b(X₀) · variables y los nombres H.
- [ ] A 390 px de ancho no hay desplazamiento horizontal de la página. La tabla se desplaza dentro de su tarjeta y los controles se acomodan en dos líneas.
- [ ] Foco visible en todos los botones y campos. Todo se usa con teclado, y el texto tiene un contraste de al menos 4.5:1.
- [ ] Con «reducir movimiento» del sistema no hay animaciones.
- [ ] Pasan `npx tsc -b`, `npm run lint`, `npm run test` y `npm run build`, y las pruebas de punta a punta (`npm run test:e2e`).
- [ ] PR a `develop` con capturas de las dos pantallas, en escritorio y en teléfono.
