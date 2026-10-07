# De dónde sale el algoritmo y dónde está en el proyecto

Documento para la sustentación: explica que el motor del método simplex es **propio** (lo escribió el equipo), en qué archivos está, de qué fuentes se tomó la teoría y por qué no se reutilizó ningún repositorio de internet.

**Última actualización:** 2026-10-07

---

## 1. Resumen

- El algoritmo **no se copió de ningún repositorio**. Está escrito en Python, desde cero, en `backend/app/simplex/`.
- La teoría viene de la bibliografía y de la clase; las fuentes están citadas en la sección 3 y en [PLAN.md §21](../PLAN.md#21-fuentes).
- El motor es **código puro**: no usa la API, ni internet, ni base de datos. Recibe el problema, resuelve y devuelve cada operación del desarrollo.
- Están completos el **simplex normal** (Sprint 1) y el **simplex extendido con Dos Fases** (Sprint 2), para Max y Min con restricciones ≤, ≥ e =. El detalle está en [docs/avance.md](avance.md).

---

## 2. Dónde está el código

### Motor (`backend/app/simplex/`)

| Archivo | Qué hace | Estado |
|---|---|---|
| `fracciones.py` | Muestra las fracciones como en el cuaderno: `25/2`, `−3`, LaTeX y decimales (solo para ver) | ✅ |
| `tabla.py` | La tabla simplex: Cj, Cb, base, lado derecho, matriz y fila Z. Es inmutable: cada operación devuelve una tabla nueva, y así se guarda el estado de cada paso | ✅ |
| `normalizacion.py` | Deja todos los lados derechos en ≥ 0: multiplica por −1 las filas negativas e invierte el signo | ✅ |
| `clasificacion.py` | Decide si es simplex normal o simplex extendido (Dos Fases) y explica por qué | ✅ |
| `forma_extendida.py` | Convierte cada restricción en igualdad: `≤` suma la holgura S, `≥` resta el exceso S y suma la artificial A, `=` suma la artificial A | ✅ |
| `tabla_inicial.py` | Tabla inicial del simplex normal y la fila Z como `0 − Z` | ✅ |
| `reglas.py` | Optimalidad, variable que entra, razón mínima, no acotado, óptimos múltiples, empates y regla de Bland | ✅ |
| `operaciones.py` | Fila pivote `(1/pivote)·R`, `(−v)·Rp' + Ri` y la fila Z | ✅ |
| `comprobacion.py` | Comprueba la fila Z con `Σ(Cb × columna) − Cj` | ✅ |
| `pasos.py` / `iteracion.py` | Registran cada operación de una iteración como un paso; detectan ciclos | ✅ |
| `simplex_normal.py` | Une todo: normaliza, clasifica, arma la tabla e itera hasta el óptimo | ✅ |
| `resultado.py` | Lee el resultado desde la matriz identidad | ✅ |
| `explicador.py` | Convierte cada paso en el texto y el LaTeX que ve el estudiante | ✅ |
| `dos_fases.py` | Fase 1 (`Max W = −ΣA`), infactibilidad, artificiales en 0, restricciones redundantes, transición y Fase 2 | ✅ |

### Pruebas (`backend/tests/simplex/`)

Un archivo de pruebas por archivo del motor, más las comparaciones con SciPy (`test_comparar_scipy.py`, `test_casos_dos_fases.py`, `test_rendimiento.py`), el ejemplo del profesor (`test_ejemplo_profesor.py`), la regla de Bland (`test_bland.py`) y el explicador → **208 pruebas del motor**, dentro de las 245 del backend.

### Lo que rodea al motor

| Archivo | Para qué |
|---|---|
| `backend/app/schemas/problema.py` | El modelo que escribe el usuario: objetivo, coeficientes y signos, con los límites de 6 variables y 6 restricciones |
| `backend/app/schemas/tabla.py` | Cómo viaja una tabla hacia el frontend |
| `backend/app/schemas/pasos.py` | Los 20 tipos de paso del modo paso a paso |
| `backend/app/api/v1/resolver.py` | El endpoint `POST /api/v1/resolver`: llama al motor y al explicador |

---

## 3. De dónde se tomó la teoría

| Fuente | Qué se tomó de ahí |
|---|---|
| **Clase y reunión con el profesor** (transcripción del 12/09/2026) | La fila Z se escribe como `0 − Z` (multiplicar por −1) y entra el **menor negativo**; la razón mínima divide `b` entre la columna que entra y **descarta los ceros**; Gauss-Jordan con `(1/pivote)·R` y `(−v)·Rp' + Ri`; el resultado se lee de la matriz identidad y las artificiales no cuentan |
| [Plan de Mejora — Método simplex paso a paso](https://www.plandemejora.com/metodo-simplex-paso-a-paso-ejemplos-maximizar-minimizar/) | Formato de la tabla con Cj, Cb, Zj y Zj − Cj; al maximizar entra el más negativo y al minimizar el más positivo; criterios de parada |
| [Plan de Mejora — Calculadora simplex online](https://www.plandemejora.com/calculadora-metodo-simplex-online/) | La calculadora que el profesor puso de ejemplo: de ahí salió la pantalla de entrada de datos y los valores que se comparan en las pruebas |
| [Juan Cruz — Teoría del método de las 2 fases](https://juancruzindustrial.com/teoria-metodo-de-las-2-fases/) | Cuándo hacen falta las Dos Fases (restricciones ≥ o =), la función `W` de la Fase 1, el criterio de infactibilidad y qué hacer con una artificial que queda en la base valiendo 0 |
| [Reis Digital — El método de las dos fases paso a paso](https://reisdigital.es/investigaciones/metodo-de-las-2-fases-paso-a-paso-investigacion-de-operaciones/) | Desarrollo completo de un ejercicio con Dos Fases, usado para contrastar |
| **Taha, H. A., *Investigación de Operaciones*** | Forma estándar, variables de holgura, exceso y artificiales; degeneración y empates; regla de Bland para evitar ciclos |

**Nada de esto es código:** son libros y páginas de teoría. El paso de la teoría al programa está en [PLAN.md §3, §4 y §8](../PLAN.md#3-simplex-normal-simplex-extendido-y-dos-fases).

---

## 4. Por qué no se reutilizó un repositorio

Antes de programar se revisaron los proyectos que aparecen al buscar "simplex" en GitHub:

| Repositorio | Por qué no sirvió |
|---|---|
| [rsizem2/simplex-algorithm](https://github.com/rsizem2/simplex-algorithm) | No guarda las tablas intermedias y no tiene licencia |
| [jadrianzc/calculadora-metodo-simplex](https://github.com/jadrianzc/calculadora-metodo-simplex) | Solo maximiza y es de escritorio (PyQt5) |
| [MichaelStott/SimplexSolver](https://github.com/MichaelStott/SimplexSolver) | Solo acepta restricciones ≤ |
| [ramfjord/simplex-solver](https://github.com/ramfjord/simplex-solver) | Muy básico |
| [dhchenx/simplex-alg-js](https://github.com/dhchenx/simplex-alg-js) | Usa Gran M, no Dos Fases |
| [chutrunganh/Simplex-Method](https://github.com/chutrunganh/Simplex-Method) | Está en C, no sirve para un backend web |

Tres razones para escribirlo nosotros:

1. **Ninguno muestra las operaciones internas**, que es justamente lo que pidió el profesor: cómo se elige el pivote, la división de la razón mínima y cada operación de fila.
2. **Casi ninguno tiene licencia**, así que copiar su código no sería legal.
3. **Es lo que se evalúa:** hay que poder explicar el algoritmo en la sustentación.

Tampoco se usó una librería de optimización (como `scipy.optimize.linprog` o PuLP): resuelven el problema pero no dicen cómo llegaron al resultado.

---

## 5. Equivalencia entre la teoría y el código

| Regla del método | Dónde está | Estado |
|---|---|---|
| Si `b < 0`, multiplicar la fila por −1 e invertir el signo | `normalizacion.py` → `normalizar()` | ✅ |
| Restricciones ≥ o = → variables artificiales → Dos Fases | `clasificacion.py` → `clasificar()` | ✅ |
| `a·x ≤ b` → `a·x + S = b`; `a·x ≥ b` → `a·x − S + A = b`; `a·x = b` → `a·x + A = b` | `forma_extendida.py` → `construir_forma_extendida()` | ✅ |
| Tabla con Cj, Cb, base, `b` y fila Z | `tabla.py` → clase `Tabla` | ✅ |
| Fracciones exactas (`25/2`, nunca `12.4999`) | `fracciones.py` y `Fraction` de Python en todo el motor | ✅ |
| Fila Z inicial `0 − Z` (coeficientes × −1) | `tabla_inicial.py` → `calcular_fila_z_inicial()` | ✅ |
| `Zj − Cj`; entra el menor negativo (Max) o el mayor positivo (Min) | `reglas.py` → `prueba_optimalidad()`, `elegir_variable_entra()` | ✅ |
| Razón mínima `b ÷ columna`, sin ceros ni negativos | `reglas.py` → `prueba_razon()`, `elegir_variable_sale()` | ✅ |
| `(1/pivote)·Rp` y `(−v)·Rp' + Ri`, también en la fila Z | `operaciones.py` | ✅ |
| Comprobación `Zj − Cj = Σ(Cb × columna) − Cj` | `comprobacion.py` → `comprobar_zj()` | ✅ |
| Resultado desde la matriz identidad, sin artificiales | `resultado.py` → `leer_resultado()` | ✅ |
| Fase 1 `Max W = −ΣA`, transición y Fase 2 | `dos_fases.py` → `resolver_dos_fases()` | ✅ |
| No acotado y óptimos múltiples | `reglas.py` → `es_no_acotado()`, `columnas_con_optimos_multiples()` | ✅ |
| Infactible (W < 0 al final de la Fase 1) | `dos_fases.py` → `iterar_fase_1()` | ✅ |
| Artificial básica en 0: sacarla o eliminar la restricción redundante | `dos_fases.py` → `sacar_artificiales()`, `eliminar_redundantes()` | ✅ |
| Degeneración y ciclos (regla de Bland) | `iteracion.py` → `DetectorCiclos`; `reglas.py` con `bland=True`; aviso en `explicador.py` | ✅ |

---

## 6. Cómo se comprueba que el algoritmo está bien

1. **Pruebas automáticas:** 245 en el backend (208 del motor). Se corren con `pytest` y también en GitHub Actions en cada subida.
2. **Comparación con SciPy:** `scipy.optimize.linprog` está instalado **solo para las pruebas**. Los casos 1–12 de [PLAN.md §16](../PLAN.md#16-pruebas) se comparan (`test_comparar_scipy.py` y `test_casos_dos_fases.py`), además de 40 problemas aleatorios de 5 × 5 y 6 × 6 (`test_rendimiento.py`) y el ejemplo de Beale, que sin la regla de Bland cicla (`test_bland.py`).
3. **Comparación con la calculadora del profesor:** el ejemplo que dictó en clase está guardado en `backend/app/ejemplos/profesor-max.simplex.json` y `profesor-min.simplex.json`; sus tablas se compararán una por una con las de la calculadora de referencia.
4. **Resultados ya verificados a mano y con SciPy:** el ejemplo del profesor da `x1 = 400`, `x2 = 25/2`, `Z = 8375/2` al maximizar, y `x1 = 50/3`, `x2 = 25/2`, `Z = 2125/6` al minimizar.

---

## 7. Guía rápida para la sustentación

```bash
git clone https://github.com/Angel17jc/MetodoSimplexCalculadora.git
cd MetodoSimplexCalculadora   # queda en develop, la rama de trabajo

# Ver el motor
code backend/app/simplex        # o abrir la carpeta en el explorador

# Correr las pruebas
cd backend
python -m venv .venv && .venv\Scripts\activate    # Windows
pip install -e ".[dev]"
pytest -q
```

Qué mostrar, en orden:

1. **[PLAN.md](../PLAN.md)** §3 y §4: la teoría acordada con el profesor (Dos Fases, formato de la tabla, reglas de Max y Min).
2. **Este documento:** de dónde salió el algoritmo y por qué es propio.
3. **`backend/app/simplex/`:** el código, un archivo por concepto del método.
4. **`pytest -q`:** las 245 pruebas en verde.
5. **[docs/avance.md](avance.md):** hasta dónde se llegó y quién hizo cada parte.
