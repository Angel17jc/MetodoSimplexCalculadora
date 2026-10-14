"""Las dos iteraciones de la Fase 1 del ejemplo del profesor (PLAN.md §10)."""

from fractions import Fraction

import pytest

from app.simplex.comprobacion import comprobar_zj
from app.simplex.operaciones import (
    aplicar_fila_pivote,
    aplicar_operacion_fila,
    aplicar_operacion_fila_z,
)
from app.simplex.tabla import Tabla


def v(*valores: int | str) -> tuple[Fraction, ...]:
    return tuple(Fraction(valor) for valor in valores)


def tabla_profesor() -> Tabla:
    return Tabla(
        columnas=("x1", "x2", "H1", "H2", "A1", "A2"),
        cj=v(0, 0, 0, 0, -1, -1),
        base=("H1", "A1", "A2"),
        cb=v(0, -1, -1),
        b=v(400, 500, 100),
        matriz=(v(1, 0, 1, 0, 0, 0), v(15, 20, 0, -1, 1, 0), v(0, 8, 0, 0, 0, 1)),
        fila_z=v(-15, -28, 0, 1, 0, 0),
        valor_z=Fraction(-600),
        nombre_objetivo="W",
    )


def test_fila_pivote_multiplica_por_el_inverso_del_pivote() -> None:
    operacion = aplicar_fila_pivote(tabla_profesor(), 2, 1)

    assert operacion.factor == Fraction(1, 8)
    assert operacion.antes == v(0, 8, 0, 0, 0, 1, 100)
    assert operacion.suma is None
    assert operacion.despues == v(0, 1, 0, 0, 0, "1/8", "25/2")
    assert operacion.tabla.fila_completa(2) == operacion.despues


def test_fila_pivote_cambia_la_base_y_el_cb_en_la_misma_fila() -> None:
    tabla = aplicar_fila_pivote(tabla_profesor(), 2, 1).tabla

    assert tabla.base == ("H1", "A1", "x2")
    assert tabla.cb == v(0, -1, 0)


def test_fila_pivote_rechaza_pivote_cero_o_negativo() -> None:
    with pytest.raises(ValueError, match="mayor que 0"):
        aplicar_fila_pivote(tabla_profesor(), 0, 1)


def test_operacion_fila_suma_el_opuesto_por_la_fila_pivote() -> None:
    tabla = aplicar_fila_pivote(tabla_profesor(), 2, 1).tabla

    operacion = aplicar_operacion_fila(tabla, 1, 2, 1)

    assert operacion.factor == -20
    assert operacion.antes == v(15, 20, 0, -1, 1, 0, 500)
    assert operacion.suma == v(0, -20, 0, 0, 0, "-5/2", -250)
    assert operacion.despues == v(15, 0, 0, -1, 1, "-5/2", 250)
    assert operacion.tabla.fila_completa(1) == operacion.despues


def test_operacion_fila_rechaza_filas_que_no_cambian() -> None:
    tabla = aplicar_fila_pivote(tabla_profesor(), 2, 1).tabla

    with pytest.raises(ValueError, match="no cambia"):
        aplicar_operacion_fila(tabla, 0, 2, 1)


def test_operacion_fila_exige_el_1_en_el_pivote() -> None:
    with pytest.raises(ValueError, match="dejar 1"):
        aplicar_operacion_fila(tabla_profesor(), 1, 2, 1)


def test_operacion_fila_z_deja_cero_bajo_la_variable_que_entra() -> None:
    tabla = aplicar_fila_pivote(tabla_profesor(), 2, 1).tabla

    operacion = aplicar_operacion_fila_z(tabla, 2, 1)

    assert operacion.fila is None
    assert operacion.factor == 28
    assert operacion.despues == v(-15, 0, 0, 1, 0, "7/2", -250)
    assert operacion.tabla.valor_z == -250


def test_segunda_iteracion_del_profesor_llega_a_w_igual_a_cero() -> None:
    tabla = aplicar_fila_pivote(tabla_profesor(), 2, 1).tabla
    tabla = aplicar_operacion_fila(tabla, 1, 2, 1).tabla
    tabla = aplicar_operacion_fila_z(tabla, 2, 1).tabla

    pivote = aplicar_fila_pivote(tabla, 1, 0)
    fila_1 = aplicar_operacion_fila(pivote.tabla, 0, 1, 0)
    fila_w = aplicar_operacion_fila_z(fila_1.tabla, 1, 0)

    assert pivote.despues == v(1, 0, 0, "-1/15", "1/15", "-1/6", "50/3")
    assert fila_1.factor == -1
    assert fila_1.despues == v(0, 0, 1, "1/15", "-1/15", "1/6", "1150/3")
    assert fila_w.factor == 15
    assert fila_w.despues == v(0, 0, 0, 0, 1, 1, 0)
    assert fila_w.tabla.base == ("H1", "x1", "x2")


def test_comprobacion_zj_coincide_con_la_operacion_de_fila() -> None:
    tabla = aplicar_fila_pivote(tabla_profesor(), 2, 1).tabla
    tabla = aplicar_operacion_fila(tabla, 1, 2, 1).tabla
    tabla = aplicar_operacion_fila_z(tabla, 2, 1).tabla

    comprobacion = comprobar_zj(tabla)

    assert comprobacion.zj == v(-15, 0, 0, 1, -1, "5/2")
    assert comprobacion.zj_menos_cj == v(-15, 0, 0, 1, 0, "7/2")
    assert comprobacion.valor_z == -250
    assert comprobacion.coincide


def test_comprobacion_zj_detecta_una_fila_z_mal_calculada() -> None:
    tabla = tabla_profesor().con_fila_z(v(-15, -28, 0, 1, 0, 0, -599))

    assert not comprobar_zj(tabla).coincide


def test_fila_pivote_acepta_pivote_negativo_si_b_es_cero() -> None:
    tabla = Tabla(
        columnas=("x1", "x2", "A1"),
        cj=v(0, 0, -1),
        base=("x2", "A1"),
        cb=v(0, -1),
        b=v(2, 0),
        matriz=(v(2, 1, 0), v(-1, 0, 1)),
        fila_z=v(0, 0, 0),
        valor_z=Fraction(0),
        nombre_objetivo="W",
    )

    operacion = aplicar_fila_pivote(tabla, 1, 0)

    assert operacion.factor == -1
    assert operacion.despues == v(1, 0, -1, 0)
    assert operacion.tabla.base == ("x2", "x1")


def test_fila_pivote_rechaza_pivote_negativo_si_b_no_es_cero() -> None:
    tabla = tabla_profesor().con_fila(1, v(-15, 20, 0, -1, 1, 0, 500))

    with pytest.raises(ValueError, match="mayor que 0"):
        aplicar_fila_pivote(tabla, 1, 0)
