"""Textos de la Fase 1, la transición a la Fase 2 y los casos especiales de Dos Fases."""

from typing import Any

from app.schemas.pasos import Paso, TipoPaso
from app.schemas.problema import Problema
from app.schemas.solucion import RespuestaResolver
from app.simplex.dos_fases import resolver_dos_fases
from app.simplex.explicador import explicar


def restriccion(coeficientes: list[str], signo: str, lado_derecho: str) -> dict[str, Any]:
    return {"coeficientes": coeficientes, "signo": signo, "lado_derecho": lado_derecho}


RESTRICCIONES_PROFESOR = [
    restriccion(["1", ""], "<=", "400"),
    restriccion(["15", "20"], ">=", "500"),
    restriccion(["", "8"], "=", "100"),
]


def resolver(
    objetivo: str, coef: list[str], restricciones: list[dict[str, Any]]
) -> RespuestaResolver:
    problema = Problema.model_validate(
        {"objetivo": objetivo, "coef_objetivo": coef, "restricciones": restricciones}
    )
    return explicar(resolver_dos_fases(problema))


def profesor(objetivo: str = "max") -> RespuestaResolver:
    return resolver(objetivo, ["10", "15"], RESTRICCIONES_PROFESOR)


def pasos_de(respuesta: RespuestaResolver, tipo: TipoPaso, fase: int | None = None) -> list[Paso]:
    return [p for p in respuesta.pasos if p.tipo == tipo and (fase is None or p.fase == fase)]


def test_cada_paso_lleva_su_fase() -> None:
    respuesta = profesor()

    fases = [paso.fase for paso in respuesta.pasos]
    assert fases[:5] == [None] * 5
    assert set(fases[5:]) == {1, 2}
    assert fases.index(2) > max(i for i, fase in enumerate(fases) if fase == 1)


def test_tabla_inicial_de_la_fase_1_explica_max_w() -> None:
    tabla = pasos_de(profesor(), TipoPaso.TABLA_INICIAL)[0]

    assert tabla.titulo == "Tabla inicial de la Fase 1"
    assert tabla.texto.startswith("Fase 1: Max W = −A1 − A2.")
    assert tabla.latex == r"\text{Max } W = -A_{1} - A_{2}"
    assert tabla.tabla is not None
    assert tabla.tabla.nombre_objetivo == "W"


def test_fila_w_inicial_y_anulacion_de_artificiales() -> None:
    respuesta = profesor()

    fila_w = pasos_de(respuesta, TipoPaso.FILA_Z_INICIAL, fase=1)[0]
    assert fila_w.titulo == "Fila W inicial: 0 − W"
    assert fila_w.latex == "W + A_{1} + A_{2} = 0"
    assert "las básicas A1 y A2 tienen un valor distinto de 0" in fila_w.texto

    anular = pasos_de(respuesta, TipoPaso.ANULAR_BASICA_EN_Z, fase=1)
    assert [paso.latex for paso in anular] == [r"W' = -1\,R_{2} + W", r"W'' = -1\,R_{3} + W'"]
    assert anular[1].texto.endswith("El último valor es el nuevo W: −600.")


def test_la_fase_1_usa_la_regla_de_maximizar_aunque_el_problema_sea_min() -> None:
    respuesta = profesor("min")

    optimalidad = pasos_de(respuesta, TipoPaso.PRUEBA_OPTIMALIDAD, fase=1)[0]
    entra = pasos_de(respuesta, TipoPaso.VARIABLE_ENTRA, fase=1)[0]
    assert optimalidad.texto.startswith("En la Fase 1 se maximiza W")
    assert entra.texto == "Entra x2: −28 es el menor negativo (el más alejado de 0)."


def test_fin_de_la_fase_1_e_inicio_de_la_fase_2() -> None:
    respuesta = profesor()

    fin = pasos_de(respuesta, TipoPaso.FIN_FASE_1)[-1]
    inicio = pasos_de(respuesta, TipoPaso.INICIO_FASE_2)[0]
    assert fin.texto.startswith("W = 0: todas las artificiales valen 0")
    assert "Se eliminan las columnas A1 y A2" in fin.texto
    assert "(x1 = 10, x2 = 15, H1 = 0, H2 = 0)" in inicio.texto
    assert "(H1 = 0, x1 = 10, x2 = 15)" in inicio.texto

    anular_z = pasos_de(respuesta, TipoPaso.ANULAR_BASICA_EN_Z, fase=2)
    assert [paso.latex for paso in anular_z] == [
        r"Z' = 10\,R_{2}'' + Z",
        r"Z'' = 15\,R_{3}' + Z'",
    ]


def test_infactible_explica_que_w_quedo_negativo() -> None:
    respuesta = resolver(
        "max",
        ["1", "1"],
        [restriccion(["1", "1"], "<=", "2"), restriccion(["1", "1"], ">=", "4")],
    )

    ultimo = respuesta.pasos[-1]
    assert ultimo.titulo == "Problema infactible"
    assert ultimo.texto.startswith("La Fase 1 terminó con W = −2, menor que 0: A1 sigue")
    assert respuesta.resultado is None


def test_restriccion_redundante_y_artificial_en_cero() -> None:
    redundante = resolver(
        "max",
        ["3", "2"],
        [
            restriccion(["1", "1"], "=", "2"),
            restriccion(["1", "1"], "=", "2"),
            restriccion(["1", ""], "<=", "1"),
        ],
    )
    sacar = resolver(
        "max",
        ["1", "1"],
        [restriccion(["2", "1"], "=", "2"), restriccion(["1", "1"], ">=", "2")],
    )

    caso = pasos_de(redundante, TipoPaso.CASO_ESPECIAL)[0]
    assert caso.titulo.endswith("es redundante")
    assert caso.titulo.startswith("R2")
    sacada = pasos_de(sacar, TipoPaso.FIN_FASE_1)[0]
    assert sacada.titulo == "Sacar A2 de la base"
    assert "entra en su fila la primera variable no artificial" in sacada.texto
    assert "(pivote −1)" in sacada.texto
