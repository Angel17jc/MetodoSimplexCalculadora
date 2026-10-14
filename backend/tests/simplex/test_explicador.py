from fractions import Fraction
from typing import Any

from app.schemas.pasos import Paso, TipoPaso
from app.schemas.problema import Problema
from app.schemas.solucion import Estado, RespuestaResolver
from app.simplex.explicador import (
    explicar,
    explicar_forma_extendida,
    expresion,
    variable_latex,
)
from app.simplex.pasos import PasoFormaExtendida
from app.simplex.simplex_normal import resolver_simplex_normal

RESTRICCIONES_CASO_3 = [
    {"coeficientes": ["1", ""], "signo": "<=", "lado_derecho": "4"},
    {"coeficientes": ["", "2"], "signo": "<=", "lado_derecho": "12"},
    {"coeficientes": ["3", "2"], "signo": "<=", "lado_derecho": "18"},
]


def resolver(
    objetivo: str, coef: list[str], restricciones: list[dict[str, Any]]
) -> RespuestaResolver:
    problema = Problema.model_validate(
        {"objetivo": objetivo, "coef_objetivo": coef, "restricciones": restricciones}
    )
    return explicar(resolver_simplex_normal(problema))


def caso_3() -> RespuestaResolver:
    return resolver("max", ["3", "5"], RESTRICCIONES_CASO_3)


def primero(respuesta: RespuestaResolver, tipo: TipoPaso) -> Paso:
    return next(paso for paso in respuesta.pasos if paso.tipo == tipo)


def test_expresion_omite_ceros_y_unos() -> None:
    coeficientes = [Fraction(1), Fraction(0), Fraction(-3), Fraction(1, 2)]

    assert expresion(coeficientes, ["x1", "x2", "x3", "x4"]) == "x1 − 3x3 + (1/2)x4"
    assert expresion([Fraction(-1)], ["x1"]) == "−x1"
    assert expresion([Fraction(0)], ["x1"]) == "0"


def test_variable_latex_pone_subindices_y_conserva_las_primas() -> None:
    assert variable_latex("x12") == "x_{12}"
    assert variable_latex("R3''") == "R_{3}''"


def test_numera_los_pasos_y_conserva_la_iteracion() -> None:
    respuesta = caso_3()

    assert [paso.indice for paso in respuesta.pasos] == list(range(len(respuesta.pasos)))
    assert respuesta.pasos[0].tipo == TipoPaso.MODELO_ORIGINAL
    assert respuesta.pasos[0].tabla is None
    assert all(paso.tabla is not None for paso in respuesta.pasos[5:])
    assert respuesta.estado == Estado.OPTIMO


def test_modelo_original_y_clasificacion() -> None:
    respuesta = caso_3()

    assert respuesta.pasos[0].texto.splitlines()[0] == "Maximizar Z = 3x1 + 5x2"
    assert respuesta.pasos[0].latex is not None
    assert r"\text{Max } Z &= 3x_{1} + 5x_{2}" in respuesta.pasos[0].latex
    assert respuesta.pasos[1].titulo == "Simplex normal"


def test_minimizar_sin_artificiales_lo_dice_en_el_titulo() -> None:
    respuesta = resolver("min", ["-3", "-5"], RESTRICCIONES_CASO_3)

    assert respuesta.pasos[1].titulo == "Simplex normal (minimización sin variables artificiales)"
    assert "no se necesitan variables artificiales ni Fase 1" in respuesta.pasos[1].texto
    assert primero(respuesta, TipoPaso.VARIABLE_ENTRA).texto.startswith(
        "Entra x2: 5 es el mayor positivo"
    )


def test_forma_extendida_y_fila_z_inicial() -> None:
    respuesta = caso_3()

    assert respuesta.pasos[4].texto == "R3 es ≤: se suma la holgura H3 y queda como igualdad."
    assert respuesta.pasos[4].latex == "3x_{1} + 2x_{2} + H_{3} = 18"
    fila_z = primero(respuesta, TipoPaso.FILA_Z_INICIAL)
    assert "Z − 3x1 − 5x2 = 0" in fila_z.texto
    assert fila_z.latex == "Z - 3x_{1} - 5x_{2} = 0"


def test_entra_el_menor_negativo_con_su_columna_resaltada() -> None:
    entra = primero(caso_3(), TipoPaso.VARIABLE_ENTRA)

    assert entra.titulo == "Entra x2"
    assert entra.texto == "Entra x2: −5 es el menor negativo (el más alejado de 0)."
    assert entra.resaltar.columnas == ["x2"]


def test_prueba_de_razon_tiene_una_linea_por_fila() -> None:
    razon = primero(caso_3(), TipoPaso.PRUEBA_RAZON)

    assert razon.razones is not None
    lineas = [(r.fila, r.calculo, r.resultado, r.menor) for r in razon.razones]
    assert lineas == [
        ("H1", "4 ÷ 0", None, False),
        ("H2", "12 ÷ 2", 6, True),
        ("H3", "18 ÷ 2", 9, False),
    ]
    assert razon.razones[0].motivo == "división entre 0: no se considera (daría infinito)"


def test_variable_sale_marca_el_pivote() -> None:
    sale = primero(caso_3(), TipoPaso.VARIABLE_SALE)

    assert sale.titulo == "Sale H2"
    assert "El pivote es 2" in sale.texto
    assert sale.resaltar.celdas == [("H2", "x2")]


def test_operaciones_de_fila_en_notacion_del_profesor() -> None:
    respuesta = caso_3()
    pivote = primero(respuesta, TipoPaso.FILA_PIVOTE)
    fila = primero(respuesta, TipoPaso.OPERACION_FILA)
    fila_z = primero(respuesta, TipoPaso.OPERACION_FILA_Z)

    assert pivote.latex == r"R_{2}' = \frac{1}{2}\,R_{2}"
    assert pivote.operacion is not None
    assert pivote.operacion.despues == [0, 1, 0, Fraction(1, 2), 0, 6]
    assert fila.latex == r"R_{3}' = -2\,R_{2}' + R_{3}"
    assert fila.operacion is not None
    assert fila.operacion.suma == [Fraction(valor) for valor in (0, -2, 0, -1, 0, -12)]
    assert fila_z.latex == r"Z' = 5\,R_{2}' + Z"
    assert fila_z.texto.endswith("El último valor es el nuevo Z: 30.")


def test_fila_sin_cambio_explica_por_que() -> None:
    sin_cambio = primero(caso_3(), TipoPaso.FILA_SIN_CAMBIO)

    assert sin_cambio.texto == "R1 no cambia: su valor en la columna x2 ya es 0."


def test_comprobacion_muestra_cada_columna() -> None:
    comprobacion = primero(caso_3(), TipoPaso.COMPROBACION_ZJ)

    assert "H2: Zj = 0·0 + 5·1/2 + 0·(−1) = 5/2 → Zj − Cj = 5/2 − 0 = 5/2" in comprobacion.texto
    assert comprobacion.texto.endswith("Coincide con la fila Z obtenida con la operación de fila.")


def test_lectura_del_resultado() -> None:
    respuesta = caso_3()
    lectura = respuesta.pasos[-1]

    assert lectura.tipo == TipoPaso.LECTURA_RESULTADO
    assert "x1 = 2, x2 = 6, H1 = 2, H2 = 0, H3 = 0." in lectura.texto
    assert respuesta.resultado is not None
    assert respuesta.resultado.z == 36


def test_no_acotado_explica_el_caso_especial() -> None:
    restricciones = [{"coeficientes": ["1", "-1"], "signo": "<=", "lado_derecho": "1"}]
    respuesta = resolver("max", ["1", "1"], restricciones)

    ultimo = respuesta.pasos[-1]
    assert ultimo.tipo == TipoPaso.CASO_ESPECIAL
    assert ultimo.titulo == "Problema no acotado"
    assert "la columna de x2 no tiene valores mayores que 0" in ultimo.texto
    assert respuesta.resultado is None


def test_optimos_multiples_explica_el_caso_especial() -> None:
    restricciones = [
        {"coeficientes": ["1", "2"], "signo": "<=", "lado_derecho": "5"},
        {"coeficientes": ["1", "1"], "signo": "<=", "lado_derecho": "4"},
    ]
    respuesta = resolver("max", ["2", "4"], restricciones)

    ultimo = respuesta.pasos[-1]
    assert ultimo.titulo == "Óptimos múltiples"
    assert ultimo.texto.startswith("x1 no es básica y tiene 0 en la fila Z")
    assert "Z seguiría valiendo 10" in ultimo.texto


def test_lado_derecho_negativo_se_explica_en_la_clasificacion() -> None:
    restricciones = [{"coeficientes": ["-1", "-1"], "signo": ">=", "lado_derecho": "-4"}]
    respuesta = resolver("max", ["1", "2"], restricciones)

    assert respuesta.pasos[1].texto.startswith("Antes de clasificar: R1 tenía el lado derecho")
    assert respuesta.pasos[2].texto.startswith("R1 se multiplicó por −1")


def test_forma_extendida_con_exceso_y_artificiales() -> None:
    """Ejemplo del profesor: R2 es ≥ (H2 y A1) y R3 es = (A2)."""
    problema = Problema.model_validate(
        {
            "objetivo": "max",
            "coef_objetivo": ["10", "15"],
            "restricciones": [
                {"coeficientes": ["1", ""], "signo": "<=", "lado_derecho": "400"},
                {"coeficientes": ["15", "20"], "signo": ">=", "lado_derecho": "500"},
                {"coeficientes": ["", "8"], "signo": "=", "lado_derecho": "100"},
            ],
        }
    )
    r2, r3 = problema.restricciones[1:]

    mayor = explicar_forma_extendida(
        PasoFormaExtendida(fila=1, restriccion=r2, holgura="H2", artificial="A1", invertida=False),
        problema,
    )
    igual = explicar_forma_extendida(
        PasoFormaExtendida(fila=2, restriccion=r3, holgura=None, artificial="A2", invertida=False),
        problema,
    )

    assert mayor.texto.startswith("R2 es ≥: se resta el exceso H2 y se suma la artificial A1.")
    assert mayor.latex == "15x_{1} + 20x_{2} - H_{2} + A_{1} = 500"
    assert igual.texto.startswith("R3 es =: no lleva holgura; se suma la artificial A2")
    assert igual.latex == "8x_{2} + A_{2} = 100"


def test_minimizar_con_coeficientes_positivos_termina_en_la_tabla_inicial() -> None:
    respuesta = resolver("min", ["3", "5"], RESTRICCIONES_CASO_3)

    optimalidad = primero(respuesta, TipoPaso.PRUEBA_OPTIMALIDAD)
    assert optimalidad.iteracion is None
    assert optimalidad.texto.endswith(
        "Ninguna variable de decisión está en la base: la solución óptima es producir 0 de "
        "cada variable (x1 = x2 = 0), con Z = 0."
    )
    assert respuesta.resultado is not None
    assert respuesta.resultado.z == 0


def test_la_tabla_optima_con_variables_de_decision_no_lleva_ese_aviso() -> None:
    optimalidad = [p for p in caso_3().pasos if p.tipo == TipoPaso.PRUEBA_OPTIMALIDAD][-1]

    assert optimalidad.texto.endswith("Se cumple: la tabla es óptima.")


def test_avisa_la_solucion_degenerada() -> None:
    """Max 2x1 + x2; x1 + x2 ≤ 4; x1 ≤ 4: H1 y H2 empatan y H2 queda básica en 0."""
    respuesta = resolver(
        "max",
        ["2", "1"],
        [
            {"coeficientes": ["1", "1"], "signo": "<=", "lado_derecho": "4"},
            {"coeficientes": ["1", ""], "signo": "<=", "lado_derecho": "4"},
        ],
    )

    actual = primero(respuesta, TipoPaso.SOLUCION_ACTUAL)
    lectura = primero(respuesta, TipoPaso.LECTURA_RESULTADO)
    assert "Solución degenerada: H2 es básica y vale 0." in actual.texto
    assert "puede repetir tablas (ciclo)" in actual.texto
    assert lectura.texto.endswith(
        "Solución degenerada: H2 es básica y vale 0. La solución es válida: solo indica que en "
        "ese punto se cruzan más restricciones de las necesarias."
    )


def test_sin_basicas_en_cero_no_hay_aviso_de_degeneracion() -> None:
    assert all("degenerada" not in paso.texto for paso in caso_3().pasos)
