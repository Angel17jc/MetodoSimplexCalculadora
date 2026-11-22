# Manual de uso

Cómo usar **Simplex Paso a Paso**. Para estudiantes y docentes: no hace falta instalar nada ni saber programar.

**Dirección:** <https://metodo-simplex-calculadora.vercel.app>

Funciona en computadora y en teléfono, con cualquier navegador actual.

---

## 1. Escribir el problema

Entra en **Calculadora**. Son tres cosas, en este orden.

### Tamaño del modelo

Escribe cuántas **variables** y cuántas **restricciones** tiene tu problema y pulsa **Generar Modelo**. Hasta 6 y 6.

Si te equivocaste, cambia el número y vuelve a pulsar *Generar Modelo*: lo que ya habías escrito se conserva.

### Objetivo

Elige **Maximizar** o **Minimizar** con el interruptor de la derecha.

### Coeficientes

Se llenan la función objetivo y cada restricción, con su signo (`≤`, `≥` o `=`) y su lado derecho.

**Qué se puede escribir en cada casilla:**

| Escribes | Vale |
|---|---|
| *(vacío)* | 0 |
| `5` · `-2` | enteros, positivos o negativos |
| `0.5` · `0,5` | decimales, con punto o con coma |
| `3/4` · `-25/2` | fracciones |

**Hasta 9 cifras por número** (hasta 999 999 999). Si escribes algo que no sirve, la casilla se marca en rojo y te dice por qué.

> **Atajos:** sobre el formulario hay botones para cargar un ejemplo ya escrito (*Ejemplo del profesor*, *Dos Fases al minimizar*, *Infactible*). Sirven para probar la calculadora en un clic.

Cuando esté listo, pulsa **Resolver paso a paso**. Antes de resolver, la barra te dice con qué método se va a resolver.

---

## 2. Entender la solución

Arriba sale el resumen: el método, el estado (óptimo, infactible…), el valor de **Z** y el de cada variable.

### Paso a paso

Es la vista por defecto, y es para lo que existe esta calculadora: **una operación a la vez**.

| Botón | Qué hace |
|---|---|
| **Siguiente** / **Anterior** | Avanza o retrocede una operación |
| **Sig. iteración** | Salta a la siguiente iteración completa |
| **Inicio** | Vuelve al primer paso |
| **▷ Reproducir** | Avanza solo; la velocidad se cambia al lado |
| **← →** | Las flechas del teclado hacen lo mismo que Anterior y Siguiente |

Arriba va el **recorrido**: en qué fase e iteración estás. Al lado de la tabla, el **registro** de la iteración actual, con lo que ya se hizo. Los grupos de pasos anteriores quedan plegados; al abrir uno, el otro se cierra.

### La tabla

```
Base   Cb   b(X₀)   x₁   x₂   H₁   H₂   A₁   A₂
```

- **Base:** la variable básica de esa fila · **Cb:** su coeficiente en el objetivo
- **b(X₀):** el lado derecho
- **H:** holguras y excesos (el exceso entra con −1) · **A:** variables artificiales

En cada paso se resalta lo que se está mirando: la columna que entra, la fila que sale y el **pivote** (con recuadro, para que se vea también impreso en blanco y negro).

### Fracciones o decimales

Todo el cálculo se hace con **fracciones exactas**, igual que a mano: nunca se redondea. El botón **Ver decimales** solo cambia cómo se muestran los números; no cambia el resultado.

---

## 3. Guardar, compartir e imprimir

| Botón | Qué hace |
|---|---|
| **Exportar PDF** | Descarga todo el desarrollo con las tablas, listo para entregar |
| **Exportar JSON** | Descarga un archivo `.simplex.json` con el problema; sirve para volver a abrirlo |
| **Importar JSON** *(en la Calculadora)* | Abre un archivo guardado y lo resuelve otra vez |
| **Compartir enlace** | Crea un enlace para que otra persona vea la misma solución |
| **Imprimir** | Abre el diálogo de impresión con el desarrollo completo |
| **Editar modelo** | Cambia los números sin salir de la solución y vuelve a resolver |

Los problemas que resuelves quedan en **Historial**, guardados solo en tu navegador: no se envían a ningún lado y puedes borrarlos cuando quieras.

---

## 4. Qué resuelve

| Caso | Qué hace la calculadora |
|---|---|
| **Simplex normal** | Cuando todas las restricciones son `≤` con lado derecho ≥ 0 |
| **Dos Fases** | Cuando hay alguna `≥` o `=`. Hace la Fase 1 con `Max W = −ΣA` y después la Fase 2 |
| **Óptimos múltiples** | Lo avisa cuando una variable no básica queda con 0 en la fila Z **y al entrar movería la solución**. Si la tabla es degenerada entraría valiendo 0 —otra base del mismo punto—, y entonces no lo anuncia |
| **No acotado** | Lo detecta y explica por qué |
| **Infactible** | Lo detecta al terminar la Fase 1 con artificiales en la base |
| **Lado derecho negativo** | Multiplica la fila por −1 y voltea el signo, y lo explica |
| **Degeneración, empates y ciclos** | Avisa del empate; si detecta un ciclo, cambia a la regla de Bland |

---

## 5. Límites

- **6 variables y 6 restricciones** como máximo.
- **9 cifras** por número (hasta 999 999 999). El cálculo aguantaría más, pero con números más largos la tabla no entra en la hoja del PDF.
- **No se resuelve un modelo con todo en cero:** si la función objetivo o alguna restricción quedan en 0, te avisa.
- No incluye: método Gran M, método gráfico, problema dual ni análisis de sensibilidad.

---

## 6. Preguntas frecuentes

**¿Tengo que registrarme?**
No. No pide datos ni cuenta de usuario.

**¿Me van a cobrar?**
No. Es un proyecto estudiantil sin fines de lucro, con fines educativos.

**¿Por qué el resultado sale como `8375/2` y no como un número normal?**
Porque es el valor exacto. Pulsa **Ver decimales** y verás `4187.5`.

**¿Por qué dice H y no S?**
Porque así se escribe en clase. La **H** es la holgura de una `≤` y también el exceso de una `≥`, que entra con −1.

**Resolví un problema y al recargar la página se perdió.**
La solución vive en la memoria del navegador. En la pantalla vacía aparece un botón para **volver a abrir el último problema**, y además lo tienes en *Historial*.

**¿Guardan algo mío?**
Se cuentan las visitas —qué página se abrió, desde qué país y con qué navegador— para saber si
la calculadora se usa y qué conviene mejorar. **No hay cookies** y no se guarda nada que diga
quién eres. Si abres un enlace compartido, tampoco se registra cuál era. Está explicado entero
en **Privacidad**, enlazada en el pie de la página.

**¿Se puede usar en clase o en un trabajo?**
Sí, para eso está. Es de uso académico libre y gratuito.
