# Guion de la demo

Qué mostrar en la sustentación de **Simplex Paso a Paso**, en qué orden y quién lo dice.

> **Supuestos de este guion:** 12 minutos, presentan los tres y el profesor puede querer escribir un
> problema suyo. Si la sustentación es más corta, está el [recorte a 5 minutos](#versión-de-5-minutos)
> al final; si algo falla, está el [plan B](#plan-b).

**Dirección:** <https://metodo-simplex-calculadora.vercel.app>

---

## Antes de entrar

Diez minutos antes, con calma:

- [ ] Abrir la calculadora **ya cargada** en una pestaña, en *Calculadora*.
- [ ] Segunda pestaña en *Nosotros*, para el cierre.
- [ ] Tener un **PDF ya exportado** en el escritorio, por si la descarga en vivo falla.
- [ ] Dejar el proyecto **levantado en local** y minimizado: si se cae el internet, se sigue ahí.
- [ ] Zoom del navegador al 110–125 % para que se lea desde atrás, y notificaciones silenciadas.
- [ ] Repasar en voz alta el resultado que tiene que salir: **Z = 8375/2**.

## Reparto

| Minuto | Quién | Qué |
|---|---|---|
| 0:00 – 1:30 | Antonio | Qué es y qué problema resuelve |
| 1:30 – 6:30 | Yeiker | La demostración del método, paso a paso |
| 6:30 – 9:30 | Angel | Exportar, compartir y cómo está construido |
| 9:30 – 12:00 | Los tres | Que la pruebe el profesor, y preguntas |

---

## 1 · Qué es (Antonio · 1:30)

Sin abrir nada todavía, mirando al profesor:

- Es una calculadora del método simplex que **no da solo el resultado**: muestra cada operación
  interna, como se hace a mano en el cuaderno.
- Para quién: el estudiante que quiere revisar su ejercicio y ver dónde se equivocó, y el docente
  que quiere proyectar una iteración en clase.
- Resuelve **simplex normal y Dos Fases**, maximizar y minimizar, con fracciones exactas.
- Está publicada, es gratis y no pide registro.

Las tecnologías **no van aquí**. Van al final, y en treinta segundos.

## 2 · La demostración (Yeiker · 5 min)

Usar **el ejemplo que el profesor dictó en clase**, que es el que él reconoce:

```
Max Z = 10x₁ + 15x₂
        x₁        ≤ 400
 15x₁ + 20x₂      ≥ 500
        8x₂       = 100
```

1. **Tamaño:** 2 variables, 3 restricciones → *Generar Modelo*. Decir al pasar que los campos
   empiezan vacíos a propósito: los llena quien usa la calculadora.
2. **Coeficientes:** escribirlos. De paso, sin detenerse: intentar escribir una letra —no entra— y
   escribir `3/4` en una casilla para enseñar que acepta fracciones, y borrarlo.
3. **Antes de resolver**, señalar el aviso de la barra: se va a resolver con **Dos Fases**, porque
   hay una `≥` y una `=`. Que se vea que lo decide la calculadora, no el usuario.
4. **Resolver paso a paso.** Aquí está el corazón de la demostración: avanzar con *Siguiente*
   cuatro o cinco veces **leyendo lo que dice el panel**, sin correr:
   - la fila Z y la prueba de optimalidad,
   - la variable que entra,
   - la prueba de la razón mínima,
   - el **pivote**, marcado con recuadro, y la operación de Gauss-Jordan fila por fila.
5. **La tabla**, señalándola con el cursor: `Base · Cb · b(X₀) · variables`, y las holguras y
   excesos con **H**. Decirlo con sus palabras: *«está como usted nos pidió que estuviera»*.
6. **Sig. iteración** hasta el final. Resultado: **x₁ = 400, x₂ = 25/2, Z = 8375/2**.
7. **Ver decimales** → `4187.5`. Explicar en una frase: el cálculo es exacto con fracciones, nunca
   se redondea; el decimal es solo otra forma de mostrarlo.

Si sobra tiempo, enseñar *Reproducir* avanzando solo. Si falta, saltar del punto 4 al 6.

## 3 · Lo demás (Angel · 3 min)

- **Exportar PDF** y abrirlo: el logo de la facultad en cada hoja, «Página X de N», el cuadro con
  la universidad y los autores, y el mismo desarrollo con todas las tablas. Es lo que se entrega
  impreso.
- **Editar modelo** desde la misma pantalla de la solución, cambiar un número y volver a resolver.
- **Historial** y **Compartir enlace**: lo resuelto queda a mano, y un enlace abre la misma
  solución en otra máquina.
- **Cómo está hecho**, en treinta segundos y sin entrar en detalle: frontend en React, API en
  Python con FastAPI, y el motor del simplex en Python puro con fracciones exactas. **495 pruebas
  automáticas** que corren solas en cada cambio, y se publica solo al subir a `main`.
- Cerrar en **Nosotros**: el equipo, y al voltear cada tarjeta, lo que hizo cada uno.

## 4 · Que la pruebe él (2:30)

Ofrecerle el teclado: *«¿Quiere escribir uno suyo?»*. Es el mejor cierre posible, porque demuestra
que no es un video ni un montaje.

Tener listos, por si pregunta «¿y si…?»:

| Si pide ver… | Escribir |
|---|---|
| Un minimizar | El mismo ejemplo con *Minimizar*: Z = 2125/6 |
| Un problema sin solución | `Max x₁`; `x₁ ≥ 10`; `x₁ ≤ 5` → lo detecta **infactible** y lo explica |
| Un problema no acotado | `Max x₁`; `x₁ ≥ 2` → avisa que **no está acotado** |

---

## Preguntas que pueden caer

| Pregunta | Respuesta corta |
|---|---|
| ¿Por qué `8375/2` y no `4187.5`? | Porque es el valor exacto: todo el cálculo va con fracciones y nunca se redondea. *Ver decimales* lo muestra en decimal |
| ¿Por qué **H** y no **S**? | La misma letra nombra la holgura de una `≤` y el exceso de una `≥`, que entra con −1. Si prefiere separarlas, se cambia |
| ¿Hasta qué tamaño resuelve? | 6 variables × 6 restricciones, y hasta 9 cifras por número. El límite es de presentación: el motor aguanta más, pero la tabla deja de entrar en la hoja |
| ¿Y el método de la Gran M? | Fuera del alcance de esta versión. Para `≥` y `=` se usa Dos Fases |
| ¿Qué pasa si el problema no tiene solución? | Lo detecta y lo explica: infactible al terminar la Fase 1, o no acotado en la prueba de razón |
| ¿Y si hay empate o ciclo? | Avisa del empate y, si detecta un ciclo, cambia a la regla de Bland |
| ¿Dónde está alojado? ¿Cuánto cuesta? | En Vercel con base de datos en Neon, en capa gratuita. Es un proyecto estudiantil sin fines de lucro |
| ¿Cómo sé que los resultados son correctos? | 495 pruebas automáticas; el motor se comparó con SciPy y el ejercicio de clase, tabla por tabla, con una calculadora de referencia |
| ¿Quién hizo qué? | Está en la página *Nosotros*, y el detalle con cada commit en `docs/avance.md` |
| ¿Se puede usar en clase? | Sí: uso académico libre y gratuito, sin publicidad y sin pedir datos |

## Plan B

| Si falla… | Qué hacer |
|---|---|
| El internet | Pasar al proyecto **levantado en local**: `http://localhost:5173`. Por eso se deja abierto antes de entrar |
| También lo local | Recorrer el **PDF exportado** del escritorio: tiene las mismas tablas, paso por paso |
| *Compartir enlace* tarda | La base de datos gratuita se duerme y el primer intento puede demorar. No insistir delante de todos: seguir con el PDF y mencionarlo |
| El proyector se ve pequeño | Subir el zoom del navegador; la interfaz se adapta y no se rompe |

## Versión de 5 minutos

1. Qué es y para quién (30 s).
2. El ejemplo del profesor hasta `Z = 8375/2`, **leyendo tres pasos** y señalando la tabla (3 min).
3. *Exportar PDF* y *Nosotros* (1 min).
4. Preguntas.

## Lo que no hay que prometer

Quedan **fuera de alcance** y conviene decirlo claro si preguntan: método de la Gran M, método
gráfico, problema dual, análisis de sensibilidad y cuentas de usuario.
