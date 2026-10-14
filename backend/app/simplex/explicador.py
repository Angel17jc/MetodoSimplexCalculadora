"""Convierte cada paso del motor en el texto y el LaTeX que ve el estudiante."""

import re
from collections.abc import Sequence
from fractions import Fraction

from app.schemas.pasos import OperacionFila, Paso, RazonFila, Resaltado, TipoPaso
from app.schemas.problema import Problema, Restriccion, Signo
from app.schemas.solucion import Estado, RespuestaResolver
from app.simplex.fracciones import a_latex, a_texto
from app.simplex.pasos import (
    PasoAnularBasica,
    PasoCasoEspecial,
    PasoCicloBland,
    PasoClasificacion,
    PasoComprobacionZj,
    PasoFilaPivote,
    PasoFilaRedundante,
    PasoFilaSinCambio,
    PasoFilaZInicial,
    PasoFinFase1,
    PasoFormaExtendida,
    PasoInicioFase2,
    PasoLecturaResultado,
    PasoModeloOriginal,
    PasoMotor,
    PasoOperacion,
    PasoOperacionFila,
    PasoOperacionFilaZ,
    PasoPruebaOptimalidad,
    PasoPruebaRazon,
    PasoSacarArtificial,
    PasoSolucionActual,
    PasoTablaInicial,
    PasoVariableEntra,
    PasoVariableSale,
)
from app.simplex.resultado import es_artificial
from app.simplex.simplex_normal import Desarrollo
from app.simplex.tabla import Tabla, etiqueta_fila

SIGNO_TEXTO: dict[Signo, str] = {"<=": "≤", ">=": "≥", "=": "="}
SIGNO_LATEX: dict[Signo, str] = {"<=": r"\le", ">=": r"\ge", "=": "="}
TITULO_NORMAL_MIN = "Simplex normal (minimización sin variables artificiales)"


# --- Formato -----------------------------------------------------------------------------


def variable_latex(nombre: str) -> str:
    """x1 → x_{1}, H2 → H_{2}, R3'' → R_{3}''."""
    return re.sub(r"^([A-Za-z]+)(\d+)", r"\1_{\2}", nombre)


def lista(nombres: Sequence[str]) -> str:
    """x1 · x1 y x2 · x1, x2 y x3."""
    if len(nombres) == 1:
        return nombres[0]
    return ", ".join(nombres[:-1]) + " y " + nombres[-1]


def expresion(coeficientes: Sequence[Fraction], nombres: Sequence[str]) -> str:
    """3x1 + 5x2 − x3, sin los términos con coeficiente 0."""
    terminos: list[str] = []
    for coeficiente, nombre in zip(coeficientes, nombres, strict=True):
        if coeficiente == 0:
            continue
        valor = abs(coeficiente)
        if valor == 1:
            texto = nombre
        elif valor.denominator == 1:
            texto = a_texto(valor) + nombre
        else:
            texto = f"({a_texto(valor)}){nombre}"
        if not terminos:
            terminos.append(("−" if coeficiente < 0 else "") + texto)
        else:
            terminos.append(("− " if coeficiente < 0 else "+ ") + texto)
    return " ".join(terminos) or "0"


def expresion_latex(coeficientes: Sequence[Fraction], nombres: Sequence[str]) -> str:
    terminos: list[str] = []
    for coeficiente, nombre in zip(coeficientes, nombres, strict=True):
        if coeficiente == 0:
            continue
        valor = abs(coeficiente)
        texto = ("" if valor == 1 else a_latex(valor)) + variable_latex(nombre)
        if not terminos:
            terminos.append(("-" if coeficiente < 0 else "") + texto)
        else:
            terminos.append(("- " if coeficiente < 0 else "+ ") + texto)
    return " ".join(terminos) or "0"


def factor_latex(factor: Fraction) -> str:
    return a_latex(factor) + r"\,"


def nombre_latex(nombre: str) -> str:
    return variable_latex(nombre)


def restriccion_texto(restriccion: Restriccion, variables: Sequence[str]) -> str:
    lado_izquierdo = expresion(restriccion.coeficientes, variables)
    return f"{lado_izquierdo} {SIGNO_TEXTO[restriccion.signo]} {a_texto(restriccion.lado_derecho)}"


def variables_de(problema: Problema) -> list[str]:
    return [f"x{numero}" for numero in range(1, len(problema.coef_objetivo) + 1)]


# --- Pasos -------------------------------------------------------------------------------


def explicar_modelo(paso: PasoModeloOriginal) -> Paso:
    problema = paso.problema
    variables = variables_de(problema)
    verbo = "Maximizar" if problema.objetivo == "max" else "Minimizar"
    funcion = expresion(problema.coef_objetivo, variables)
    lineas = [f"{verbo} Z = {funcion}", "sujeto a:"]
    lineas += [restriccion_texto(restriccion, variables) for restriccion in problema.restricciones]
    lineas.append(f"{', '.join(variables)} ≥ 0")

    abreviatura = "Max" if problema.objetivo == "max" else "Min"
    filas_latex = [
        rf"\text{{{abreviatura} }} Z &= {expresion_latex(problema.coef_objetivo, variables)}"
    ]
    filas_latex += [
        f"{expresion_latex(r.coeficientes, variables)} &{SIGNO_LATEX[r.signo]} "
        f"{a_latex(r.lado_derecho)}"
        for r in problema.restricciones
    ]
    filas_latex.append(", ".join(variable_latex(v) for v in variables) + r" &\ge 0")
    return Paso(
        indice=0,
        tipo=TipoPaso.MODELO_ORIGINAL,
        titulo="Modelo original",
        texto="\n".join(lineas),
        latex=r"\begin{aligned}" + r" \\ ".join(filas_latex) + r"\end{aligned}",
    )


def explicar_clasificacion(paso: PasoClasificacion, problema: Problema) -> Paso:
    clasificacion = paso.clasificacion
    if clasificacion.tipo == "extendido":
        titulo = "Simplex extendido — Dos Fases"
    elif problema.objetivo == "min":
        titulo = TITULO_NORMAL_MIN
    else:
        titulo = "Simplex normal"
    texto = clasificacion.motivo
    if paso.invertidas:
        filas = lista([etiqueta_fila(fila) for fila in paso.invertidas])
        plural = "tenían" if len(paso.invertidas) > 1 else "tenía"
        texto = (
            f"Antes de clasificar: {filas} {plural} el lado derecho negativo, así que se "
            f"multiplicó por −1 y el signo se invirtió (≤ ↔ ≥).\n{texto}"
        )
    return Paso(indice=0, tipo=TipoPaso.CLASIFICACION, titulo=titulo, texto=texto)


def explicar_forma_extendida(paso: PasoFormaExtendida, problema: Problema) -> Paso:
    variables = variables_de(problema)
    fila = etiqueta_fila(paso.fila)
    restriccion = paso.restriccion
    signo = SIGNO_TEXTO[restriccion.signo]
    holgura, artificial = paso.holgura, paso.artificial
    agregadas = ""
    if restriccion.signo == "<=" and holgura:
        texto = f"{fila} es ≤: se suma la holgura {holgura} y queda como igualdad."
        agregadas = f" + {variable_latex(holgura)}"
    elif restriccion.signo == ">=" and holgura and artificial:
        texto = (
            f"{fila} es ≥: se resta el exceso {holgura} y se suma la artificial {artificial}. "
            f"El exceso tiene −1 en su columna, así que {artificial} es la variable básica "
            "inicial de la fila."
        )
        agregadas = f" - {variable_latex(holgura)} + {variable_latex(artificial)}"
    elif restriccion.signo == "=" and artificial:
        texto = (
            f"{fila} es =: no lleva holgura; se suma la artificial {artificial} para tener "
            "una variable básica inicial en la fila."
        )
        agregadas = f" + {variable_latex(artificial)}"
    else:
        raise ValueError(f"{fila} es {signo} y no tiene las variables que le corresponden")
    if paso.invertida:
        texto = f"{fila} se multiplicó por −1 porque su lado derecho era negativo. " + texto
    izquierda = expresion_latex(restriccion.coeficientes, variables)
    return Paso(
        indice=0,
        tipo=TipoPaso.FORMA_EXTENDIDA,
        titulo=f"Forma extendida de {fila}",
        texto=texto,
        latex=f"{izquierda}{agregadas} = {a_latex(restriccion.lado_derecho)}",
    )


def explicar_tabla_inicial(paso: PasoTablaInicial, tabla: Tabla) -> Paso:
    if tabla.nombre_objetivo == "W":
        artificiales = [columna for columna in tabla.columnas if es_artificial(columna)]
        return Paso(
            indice=0,
            tipo=TipoPaso.TABLA_INICIAL,
            titulo="Tabla inicial de la Fase 1",
            texto=(
                f"Fase 1: Max W = −{' − '.join(artificiales)}. Minimizar la suma de "
                "artificiales es lo mismo que maximizar su negativo; así se usa la misma regla "
                "que en maximización. Cj es −1 en las artificiales y 0 en las demás columnas. "
                f"La base inicial es {lista(tabla.base)}: sus columnas son la matriz identidad, "
                "y Cb es el Cj de cada básica."
            ),
            latex=rf"\text{{Max }} W = -{' - '.join(variable_latex(a) for a in artificiales)}",
            resaltar=Resaltado(columnas=list(tabla.base)),
        )
    return Paso(
        indice=0,
        tipo=TipoPaso.TABLA_INICIAL,
        titulo="Tabla inicial",
        texto=(
            f"Las holguras {lista(tabla.base)} forman la base inicial: sus columnas son la "
            "matriz identidad. Cj es el coeficiente de cada variable en la función objetivo y "
            "Cb es el Cj de la variable básica de cada fila."
        ),
        resaltar=Resaltado(columnas=list(tabla.base)),
    )


def explicar_fila_z_inicial(paso: PasoFilaZInicial, tabla: Tabla) -> Paso:
    objetivo = tabla.nombre_objetivo
    coeficientes = (Fraction(1), *(-cj for cj in paso.cj))
    nombres = (objetivo, *tabla.columnas)
    texto = (
        f"Se pasa todo al lado izquierdo: {expresion(coeficientes, nombres)} = 0. Equivale "
        "a multiplicar por −1 los coeficientes de la función objetivo; así se escriben en "
        f"la fila {objetivo}."
    )
    sin_anular = [
        basica for basica in tabla.base if tabla.fila_z[tabla.columnas.index(basica)] != 0
    ]
    if sin_anular:
        sujeto = "la básica" if len(sin_anular) == 1 else "las básicas"
        verbo = "tiene" if len(sin_anular) == 1 else "tienen"
        texto += (
            f" Todavía no está lista: {sujeto} {lista(sin_anular)} {verbo} un valor distinto "
            f"de 0 en la fila {objetivo}. Se deja en 0 con una operación de fila por cada una."
        )
    return Paso(
        indice=0,
        tipo=TipoPaso.FILA_Z_INICIAL,
        titulo=f"Fila {objetivo} inicial: 0 − {objetivo}",
        texto=texto,
        latex=f"{expresion_latex(coeficientes, nombres)} = 0",
        resaltar=Resaltado(filas=[objetivo]),
    )


def explicar_anular_basica(paso: PasoAnularBasica, tabla: Tabla) -> Paso:
    operacion = paso.operacion
    columna = tabla.columnas[operacion.columna]
    objetivo = tabla.nombre_objetivo
    latex = latex_suma(paso)
    return Paso(
        indice=0,
        tipo=TipoPaso.ANULAR_BASICA_EN_Z,
        titulo=f"Anular {columna} en la fila {objetivo}",
        texto=(
            f"{columna} es básica en {paso.nombre_pivote}, pero tiene {a_texto(-operacion.factor)} "
            f"en la fila {objetivo}; una variable básica debe tener 0. Se suma "
            f"{a_texto(operacion.factor)} por {paso.nombre_pivote} a la fila {objetivo}. El "
            f"último valor es el nuevo {objetivo}: {a_texto(operacion.despues[-1])}."
        ),
        latex=latex,
        operacion=operacion_esquema(paso, latex),
        resaltar=Resaltado(filas=[objetivo, columna], columnas=[columna]),
    )


def explicar_optimalidad(paso: PasoPruebaOptimalidad, tabla: Tabla) -> Paso:
    optimalidad = paso.optimalidad
    maximizar = optimalidad.objetivo == "max"
    objetivo = tabla.nombre_objetivo
    if objetivo == "W":
        regla = "En la Fase 1 se maximiza W: se termina cuando toda la fila W es cero o positiva."
    elif maximizar:
        regla = "Al maximizar se termina cuando toda la fila Z es cero o positiva."
    else:
        regla = "Al minimizar se termina cuando toda la fila Z es cero o negativa."
    if optimalidad.termina:
        conclusion = "Se cumple: la tabla es óptima."
        decision = [columna for columna in tabla.columnas if columna.startswith("x")]
        if objetivo == "Z" and not any(basica.startswith("x") for basica in tabla.base):
            conclusion += (
                " Ninguna variable de decisión está en la base: la solución óptima es producir "
                f"0 de cada variable ({' = '.join(decision)} = 0), con Z = "
                f"{a_texto(tabla.valor_z)}."
            )
    else:
        valores = lista(
            [f"{tabla.columnas[c]} ({a_texto(tabla.fila_z[c])})" for c in optimalidad.candidatas]
        )
        tipo = "negativos" if maximizar else "positivos"
        conclusion = f"Hay valores {tipo} en {valores}: se continúa."
    return Paso(
        indice=0,
        tipo=TipoPaso.PRUEBA_OPTIMALIDAD,
        titulo="Prueba de optimalidad",
        texto=f"{regla} {conclusion}",
        resaltar=Resaltado(
            filas=[objetivo], columnas=[tabla.columnas[c] for c in optimalidad.candidatas]
        ),
    )


def explicar_variable_entra(paso: PasoVariableEntra, tabla: Tabla, objetivo: str) -> Paso:
    entrada = paso.entrada
    nombre = tabla.columnas[entrada.columna]
    valor = a_texto(entrada.valor)
    if entrada.bland:
        signo = "negativo" if objetivo == "max" else "positivo"
        mas_lejano = min(tabla.fila_z) if objetivo == "max" else max(tabla.fila_z)
        texto = (
            f"Entra {nombre} por la regla de Bland: es la primera columna con valor {signo} "
            f"({valor})"
        )
        texto += (
            f", aunque {a_texto(mas_lejano)} esté más alejado de 0."
            if mas_lejano != entrada.valor
            else "."
        )
    elif objetivo == "max":
        texto = f"Entra {nombre}: {valor} es el menor negativo (el más alejado de 0)."
    else:
        texto = f"Entra {nombre}: {valor} es el mayor positivo."
    if entrada.hay_empate:
        empatadas = [tabla.columnas[c] for c in entrada.empatadas]
        texto += (
            f" {lista(empatadas)} empatan con {valor}. Se elige {nombre} por estar primero. "
            f"A mano puedes elegir cualquiera: el valor óptimo de {tabla.nombre_objetivo} es el "
            "mismo, aunque las tablas intermedias pueden cambiar."
        )
    return Paso(
        indice=0,
        tipo=TipoPaso.VARIABLE_ENTRA,
        titulo=f"Entra {nombre}",
        texto=texto,
        resaltar=Resaltado(columnas=[nombre], filas=[tabla.nombre_objetivo]),
    )


def explicar_razon(paso: PasoPruebaRazon, tabla: Tabla) -> Paso:
    columna = tabla.columnas[paso.columna]
    resultados = [r.resultado for r in paso.razones if r.resultado is not None]
    menor = min(resultados) if resultados else None
    elegida = next((r.fila for r in paso.razones if r.resultado == menor), None)

    razones = []
    for razon in paso.razones:
        b, valor = a_texto(razon.b), a_texto(razon.valor)
        divisor = f"({valor})" if razon.valor < 0 else valor
        motivo = None
        if razon.motivo == "cero":
            motivo = "división entre 0: no se considera (daría infinito)"
        elif razon.motivo == "negativo":
            motivo = "valor negativo: no se considera"
        razones.append(
            RazonFila(
                fila=tabla.base[razon.fila],
                participa=razon.participa,
                calculo=f"{b} ÷ {divisor}",
                resultado=razon.resultado,
                motivo=motivo,
                menor=razon.fila == elegida,
            )
        )

    texto = (
        f"Se divide cada b entre el valor de la columna {columna}. Los ceros y los negativos "
        "no se consideran."
    )
    if menor is None:
        texto += " Ninguna fila participa."
    else:
        texto += f" La menor razón es {a_texto(menor)}."
    return Paso(
        indice=0,
        tipo=TipoPaso.PRUEBA_RAZON,
        titulo="Prueba de razón",
        texto=texto,
        razones=razones,
        resaltar=Resaltado(
            columnas=[columna],
            filas=[tabla.base[r.fila] for r in paso.razones if r.participa],
        ),
    )


def explicar_variable_sale(paso: PasoVariableSale, tabla: Tabla) -> Paso:
    entra = tabla.columnas[paso.columna]
    salida = paso.salida
    texto = (
        f"Sale {paso.sale}: tiene la menor razón ({a_texto(salida.razon)}). El pivote es "
        f"{a_texto(paso.pivote)}, el cruce de la fila de {paso.sale} con la columna de {entra}."
    )
    if salida.hay_empate and salida.bland:
        empatadas = [tabla.base[fila] for fila in salida.empatadas]
        texto += (
            f" {lista(empatadas)} empatan con razón {a_texto(salida.razon)}. Por la regla de "
            f"Bland sale la variable básica de menor índice: {paso.sale}."
        )
    elif salida.hay_empate:
        empatadas = [tabla.base[fila] for fila in salida.empatadas]
        texto += (
            f" {lista(empatadas)} empatan con razón {a_texto(salida.razon)}. Se elige la "
            f"primera fila ({paso.sale}). La siguiente solución será degenerada: una variable "
            "básica quedará en 0."
        )
    return Paso(
        indice=0,
        tipo=TipoPaso.VARIABLE_SALE,
        titulo=f"Sale {paso.sale}",
        texto=texto,
        resaltar=Resaltado(columnas=[entra], filas=[paso.sale], celdas=[(paso.sale, entra)]),
    )


def operacion_esquema(paso: PasoOperacion, latex: str) -> OperacionFila:
    operacion = paso.operacion
    return OperacionFila(
        fila=paso.nombre,
        latex=latex,
        antes=list(operacion.antes),
        suma=None if operacion.suma is None else list(operacion.suma),
        despues=list(operacion.despues),
    )


def explicar_fila_pivote(paso: PasoFilaPivote, tabla: Tabla) -> Paso:
    operacion = paso.operacion
    entra = tabla.columnas[operacion.columna]
    pivote = 1 / operacion.factor
    latex = (
        f"{nombre_latex(paso.nombre)} = {factor_latex(operacion.factor)}"
        f"{nombre_latex(paso.nombre_anterior)}"
    )
    cb = a_texto(tabla.cb[operacion.fila_pivote])
    if pivote == 1:
        texto = f"El pivote ya es 1: {paso.nombre_anterior} queda igual."
    else:
        texto = (
            f"Se multiplica {paso.nombre_anterior} por el inverso del pivote "
            f"({a_texto(operacion.factor)}) para dejar 1 en el pivote."
        )
    texto += f" {entra} entra a la base en esta fila y su Cb pasa a ser {cb}."
    return Paso(
        indice=0,
        tipo=TipoPaso.FILA_PIVOTE,
        titulo=f"Fila pivote: {paso.nombre}",
        texto=texto,
        latex=latex,
        operacion=operacion_esquema(paso, latex),
        resaltar=Resaltado(filas=[entra], celdas=[(entra, entra)]),
    )


def latex_suma(paso: PasoOperacion) -> str:
    return (
        f"{nombre_latex(paso.nombre)} = {factor_latex(paso.operacion.factor)}"
        f"{nombre_latex(paso.nombre_pivote)} + {nombre_latex(paso.nombre_anterior)}"
    )


def explicar_operacion_fila(paso: PasoOperacionFila, tabla: Tabla) -> Paso:
    operacion = paso.operacion
    if operacion.fila is None:
        raise ValueError("La operación de fila necesita el número de fila")
    columna = tabla.columnas[operacion.columna]
    valor = -operacion.factor
    latex = latex_suma(paso)
    return Paso(
        indice=0,
        tipo=TipoPaso.OPERACION_FILA,
        titulo=f"Operación en {paso.nombre_anterior}",
        texto=(
            f"{paso.nombre_anterior} tiene {a_texto(valor)} en la columna {columna}. Para "
            f"dejar 0 se le suma el opuesto ({a_texto(operacion.factor)}) multiplicado por la "
            f"fila pivote {paso.nombre_pivote}."
        ),
        latex=latex,
        operacion=operacion_esquema(paso, latex),
        resaltar=Resaltado(filas=[tabla.base[operacion.fila]], columnas=[columna]),
    )


def explicar_fila_sin_cambio(paso: PasoFilaSinCambio, tabla: Tabla) -> Paso:
    columna = tabla.columnas[paso.columna]
    return Paso(
        indice=0,
        tipo=TipoPaso.FILA_SIN_CAMBIO,
        titulo=f"{paso.nombre} no cambia",
        texto=f"{paso.nombre} no cambia: su valor en la columna {columna} ya es 0.",
        resaltar=Resaltado(filas=[tabla.base[paso.fila]], columnas=[columna]),
    )


def explicar_operacion_fila_z(paso: PasoOperacionFilaZ, tabla: Tabla) -> Paso:
    operacion = paso.operacion
    columna = tabla.columnas[operacion.columna]
    valor = -operacion.factor
    latex = latex_suma(paso)
    objetivo = tabla.nombre_objetivo
    return Paso(
        indice=0,
        tipo=TipoPaso.OPERACION_FILA_Z,
        titulo=f"Operación en la fila {objetivo}",
        texto=(
            f"La fila {objetivo} tiene {a_texto(valor)} bajo {columna}. Para dejar 0 se le suma "
            f"el opuesto ({a_texto(operacion.factor)}) multiplicado por la fila pivote "
            f"{paso.nombre_pivote}. El último valor es el nuevo {objetivo}: "
            f"{a_texto(operacion.despues[-1])}."
        ),
        latex=latex,
        operacion=operacion_esquema(paso, latex),
        resaltar=Resaltado(filas=[objetivo], columnas=[columna]),
    )


def producto(cb: Fraction, valor: Fraction) -> str:
    texto = a_texto(valor)
    return f"{a_texto(cb)}·({texto})" if valor < 0 else f"{a_texto(cb)}·{texto}"


def explicar_comprobacion(paso: PasoComprobacionZj, tabla: Tabla) -> Paso:
    comprobacion = paso.comprobacion
    lineas = []
    for indice, nombre in enumerate(tabla.columnas):
        terminos = " + ".join(
            producto(cb, valor) for cb, valor in zip(tabla.cb, tabla.columna(indice), strict=True)
        )
        zj = comprobacion.zj[indice]
        cj = tabla.cj[indice]
        resta = f"({a_texto(cj)})" if cj < 0 else a_texto(cj)
        lineas.append(
            f"{nombre}: Zj = {terminos} = {a_texto(zj)} → Zj − Cj = {a_texto(zj)} − {resta} "
            f"= {a_texto(comprobacion.zj_menos_cj[indice])}"
        )
    terminos_z = " + ".join(producto(cb, b) for cb, b in zip(tabla.cb, tabla.b, strict=True))
    objetivo = tabla.nombre_objetivo
    lineas.append(f"{objetivo} = Σ(Cb × b) = {terminos_z} = {a_texto(comprobacion.valor_z)}")
    resultado = (
        f"Coincide con la fila {objetivo} obtenida con la operación de fila."
        if comprobacion.coincide
        else f"No coincide con la fila {objetivo}: hay un error en las operaciones."
    )
    return Paso(
        indice=0,
        tipo=TipoPaso.COMPROBACION_ZJ,
        titulo="Comprobación: Zj − Cj",
        texto="\n".join([*lineas, resultado]),
        resaltar=Resaltado(filas=[objetivo]),
    )


def valores_texto(valores: dict[str, Fraction]) -> str:
    return ", ".join(f"{nombre} = {a_texto(valor)}" for nombre, valor in valores.items())


def aviso_degenerada(tabla: Tabla, final: bool = False) -> str:
    """Texto que se agrega si alguna variable básica vale 0; vacío si no."""
    en_cero = [basica for basica, b in zip(tabla.base, tabla.b, strict=True) if b == 0]
    if not en_cero:
        return ""
    verbo = "es básica y vale" if len(en_cero) == 1 else "son básicas y valen"
    aviso = f" Solución degenerada: {lista(en_cero)} {verbo} 0."
    if final:
        return aviso + (
            " La solución es válida: solo indica que en ese punto se cruzan más restricciones de "
            "las necesarias."
        )
    return aviso + (
        " Es válida, pero en la siguiente prueba de razón puede haber razones iguales a 0 y, en "
        "casos raros, el método puede repetir tablas (ciclo)."
    )


def explicar_solucion_actual(paso: PasoSolucionActual, tabla: Tabla) -> Paso:
    return Paso(
        indice=0,
        tipo=TipoPaso.SOLUCION_ACTUAL,
        titulo=f"Solución al final de la iteración {paso.iteracion}",
        texto=(
            f"Básicas: {valores_texto(paso.valores)}. Las no básicas valen 0. "
            f"{tabla.nombre_objetivo} = {a_texto(paso.valor_z)}.{aviso_degenerada(tabla)}"
        ),
        resaltar=Resaltado(columnas=["b"]),
    )


def explicar_lectura(paso: PasoLecturaResultado, tabla: Tabla) -> Paso:
    return Paso(
        indice=0,
        tipo=TipoPaso.LECTURA_RESULTADO,
        titulo="Lectura del resultado",
        texto=(
            "Cada variable básica toma el valor del lado derecho de la fila donde tiene el 1 de "
            "la matriz identidad; las no básicas valen 0.\n"
            f"{valores_texto(paso.valores)}.\nZ = {a_texto(paso.valor_z)}."
            f"{aviso_degenerada(tabla, final=True)}"
        ),
        resaltar=Resaltado(columnas=["b", *tabla.base]),
    )


def explicar_caso_especial(paso: PasoCasoEspecial, tabla: Tabla) -> Paso:
    nombres = [tabla.columnas[c] for c in paso.columnas]
    if paso.estado == Estado.INFACTIBLE:
        verbo = "sigue" if len(nombres) == 1 else "siguen"
        return Paso(
            indice=0,
            tipo=TipoPaso.CASO_ESPECIAL,
            titulo="Problema infactible",
            texto=(
                f"La Fase 1 terminó con W = {a_texto(tabla.valor_z)}, menor que 0: "
                f"{lista(nombres)} {verbo} en la base con valor distinto de 0. No existe "
                "ningún punto que cumpla todas las restricciones a la vez, así que el problema "
                "no tiene solución y no se pasa a la Fase 2."
            ),
            resaltar=Resaltado(columnas=nombres, filas=["W", *nombres]),
        )
    if paso.estado == Estado.NO_ACOTADO:
        nombre = nombres[0]
        titulo = "Problema no acotado"
        texto = (
            f"Ninguna fila participa en la prueba de razón: la columna de {nombre} no tiene "
            f"valores mayores que 0. {nombre} puede crecer sin límite y Z también, así que no "
            "hay solución óptima."
        )
    else:
        verbo = "tiene" if len(nombres) == 1 else "tienen"
        titulo = "Óptimos múltiples"
        texto = (
            f"{lista(nombres)} no es básica y {verbo} 0 en la fila Z: si entrara a la base, Z "
            f"seguiría valiendo {a_texto(tabla.valor_z)}. Hay más de una solución óptima; esta "
            "es una de ellas."
        )
        if len(nombres) > 1:
            texto = texto.replace("no es básica", "no son básicas").replace("entrara", "entraran")
    return Paso(
        indice=0,
        tipo=TipoPaso.CASO_ESPECIAL,
        titulo=titulo,
        texto=texto,
        resaltar=Resaltado(columnas=nombres, filas=["Z"]),
    )


def explicar_ciclo_bland(paso: PasoCicloBland, tabla: Tabla) -> Paso:
    return Paso(
        indice=0,
        tipo=TipoPaso.CASO_ESPECIAL,
        titulo="Ciclo detectado: regla de Bland",
        texto=(
            f"La base {lista(paso.base)} ya apareció en una tabla anterior: con soluciones "
            "degeneradas el método puede dar vueltas sin mejorar "
            f"{tabla.nombre_objetivo}. Desde aquí se usa la regla de Bland: entra la primera "
            "columna (de menor índice) que mejora el objetivo y, si hay empate en la prueba de "
            "razón, sale la variable básica de menor índice. Con esta regla el método siempre "
            "termina."
        ),
        resaltar=Resaltado(columnas=list(paso.base)),
    )


def explicar_sacar_artificial(paso: PasoSacarArtificial, tabla: Tabla) -> Paso:
    entra = tabla.columnas[paso.columna]
    fila = tabla.base[paso.fila]
    return Paso(
        indice=0,
        tipo=TipoPaso.FIN_FASE_1,
        titulo=f"Sacar {paso.artificial} de la base",
        texto=(
            f"W = 0, pero {paso.artificial} sigue en la base con valor 0. Para quitarla, entra "
            f"en su fila la primera variable no artificial con valor distinto de 0: {entra} "
            f"(pivote {a_texto(paso.pivote)}). Como b = 0, el pivote puede ser negativo: "
            "ningún lado derecho cambia."
        ),
        resaltar=Resaltado(columnas=[entra], filas=[fila], celdas=[(fila, entra)]),
    )


def explicar_fila_redundante(paso: PasoFilaRedundante, tabla: Tabla) -> Paso:
    return Paso(
        indice=0,
        tipo=TipoPaso.CASO_ESPECIAL,
        titulo=f"{paso.nombre} es redundante",
        texto=(
            f"{paso.artificial} sigue en la base con valor 0 y su fila {paso.nombre} solo tiene "
            "ceros fuera de las artificiales: la restricción es combinación de las demás (por "
            "ejemplo, una igualdad repetida). Se elimina la fila; las soluciones no cambian."
        ),
    )


def explicar_fin_fase_1(paso: PasoFinFase1, tabla: Tabla) -> Paso:
    return Paso(
        indice=0,
        tipo=TipoPaso.FIN_FASE_1,
        titulo="Fin de la Fase 1",
        texto=(
            f"W = {a_texto(paso.valor_w)}: todas las artificiales valen 0, así que el problema "
            f"tiene solución factible. Se eliminan las columnas {lista(paso.eliminadas)}; ya no "
            f"hacen falta. La base {lista(tabla.base)} es el punto de partida de la Fase 2."
        ),
        resaltar=Resaltado(columnas=list(tabla.base)),
    )


def explicar_inicio_fase_2(paso: PasoInicioFase2, tabla: Tabla) -> Paso:
    cj = ", ".join(
        f"{nombre} = {a_texto(valor)}"
        for nombre, valor in zip(tabla.columnas, paso.cj, strict=True)
    )
    cb = ", ".join(
        f"{basica} = {a_texto(valor)}" for basica, valor in zip(tabla.base, tabla.cb, strict=True)
    )
    return Paso(
        indice=0,
        tipo=TipoPaso.INICIO_FASE_2,
        titulo="Inicio de la Fase 2",
        texto=(
            "Se vuelve a la función objetivo del problema: Cj toma los coeficientes originales "
            f"({cj}) y Cb el Cj de cada básica ({cb}). La fila Z se escribe de nuevo."
        ),
        resaltar=Resaltado(columnas=list(tabla.base)),
    )


# --- Desarrollo completo -----------------------------------------------------------------


def explicar_paso(paso: PasoMotor, problema: Problema) -> Paso:
    """Texto y LaTeX del paso, con su tabla y su número de iteración."""
    if isinstance(paso, PasoModeloOriginal):
        explicado = explicar_modelo(paso)
    elif isinstance(paso, PasoClasificacion):
        explicado = explicar_clasificacion(paso, problema)
    elif isinstance(paso, PasoFormaExtendida):
        explicado = explicar_forma_extendida(paso, problema)
    else:
        tabla = paso.tabla
        if tabla is None:
            raise ValueError(f"El paso {type(paso).__name__} necesita su tabla")
        explicado = explicar_con_tabla(paso, tabla, problema)
    return explicado.model_copy(
        update={
            "fase": paso.fase,
            "iteracion": paso.iteracion,
            "tabla": None if paso.tabla is None else paso.tabla.a_esquema(),
        }
    )


def explicar_con_tabla(paso: PasoMotor, tabla: Tabla, problema: Problema) -> Paso:
    if isinstance(paso, PasoTablaInicial):
        return explicar_tabla_inicial(paso, tabla)
    if isinstance(paso, PasoFilaZInicial):
        return explicar_fila_z_inicial(paso, tabla)
    if isinstance(paso, PasoPruebaOptimalidad):
        return explicar_optimalidad(paso, tabla)
    if isinstance(paso, PasoAnularBasica):
        return explicar_anular_basica(paso, tabla)
    if isinstance(paso, PasoVariableEntra):
        objetivo = "max" if tabla.nombre_objetivo == "W" else problema.objetivo
        return explicar_variable_entra(paso, tabla, objetivo)
    if isinstance(paso, PasoPruebaRazon):
        return explicar_razon(paso, tabla)
    if isinstance(paso, PasoVariableSale):
        return explicar_variable_sale(paso, tabla)
    if isinstance(paso, PasoFilaPivote):
        return explicar_fila_pivote(paso, tabla)
    if isinstance(paso, PasoOperacionFila):
        return explicar_operacion_fila(paso, tabla)
    if isinstance(paso, PasoFilaSinCambio):
        return explicar_fila_sin_cambio(paso, tabla)
    if isinstance(paso, PasoOperacionFilaZ):
        return explicar_operacion_fila_z(paso, tabla)
    if isinstance(paso, PasoComprobacionZj):
        return explicar_comprobacion(paso, tabla)
    if isinstance(paso, PasoSolucionActual):
        return explicar_solucion_actual(paso, tabla)
    if isinstance(paso, PasoLecturaResultado):
        return explicar_lectura(paso, tabla)
    if isinstance(paso, PasoCasoEspecial):
        return explicar_caso_especial(paso, tabla)
    if isinstance(paso, PasoCicloBland):
        return explicar_ciclo_bland(paso, tabla)
    if isinstance(paso, PasoSacarArtificial):
        return explicar_sacar_artificial(paso, tabla)
    if isinstance(paso, PasoFilaRedundante):
        return explicar_fila_redundante(paso, tabla)
    if isinstance(paso, PasoFinFase1):
        return explicar_fin_fase_1(paso, tabla)
    if isinstance(paso, PasoInicioFase2):
        return explicar_inicio_fase_2(paso, tabla)
    raise TypeError(f"Paso sin explicación: {type(paso).__name__}")


def explicar(desarrollo: Desarrollo) -> RespuestaResolver:
    """Convierte el desarrollo del motor en la respuesta de /resolver, con los pasos numerados."""
    pasos = [
        explicar_paso(paso, desarrollo.problema).model_copy(update={"indice": indice})
        for indice, paso in enumerate(desarrollo.pasos)
    ]
    return RespuestaResolver(
        problema=desarrollo.problema,
        clasificacion=desarrollo.clasificacion,
        estado=desarrollo.estado,
        pasos=pasos,
        resultado=desarrollo.resultado,
    )
