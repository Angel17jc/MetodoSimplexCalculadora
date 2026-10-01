from fractions import Fraction

import pytest

from app.simplex.reglas import elegir_variable_entra, prueba_optimalidad
from app.simplex.tabla import Tabla


def v(*valores: int | str) -> tuple[Fraction, ...]:
    return tuple(Fraction(valor) for valor in valores)


def tabla_con_fila_z(*fila_z: int | str) -> Tabla:
    """Tabla de una fila con la fila Z indicada; las columnas son x1, x2…"""
    columnas = tuple(f"x{numero}" for numero in range(1, len(fila_z) + 1))
    return Tabla(
        columnas=columnas,
        cj=v(*(0 for _ in fila_z)),
        base=("x1",),
        cb=v(0),
        b=v(1),
        matriz=(v(*(1 for _ in fila_z)),),
        fila_z=v(*fila_z),
        valor_z=Fraction(0),
    )


def test_maximizar_continua_si_hay_negativos() -> None:
    optimalidad = prueba_optimalidad(tabla_con_fila_z(-3, -5, 0, 2), "max")

    assert not optimalidad.termina
    assert optimalidad.candidatas == (0, 1)


def test_maximizar_termina_con_todo_cero_o_positivo() -> None:
    optimalidad = prueba_optimalidad(tabla_con_fila_z(0, 0, "3/2", 1), "max")

    assert optimalidad.termina
    assert optimalidad.candidatas == ()


def test_minimizar_continua_si_hay_positivos() -> None:
    optimalidad = prueba_optimalidad(tabla_con_fila_z(-3, 5, 0, "1/2"), "min")

    assert not optimalidad.termina
    assert optimalidad.candidatas == (1, 3)


def test_minimizar_termina_con_todo_cero_o_negativo() -> None:
    assert prueba_optimalidad(tabla_con_fila_z(-3, -5, 0, 0), "min").termina


def test_al_maximizar_entra_el_menor_negativo() -> None:
    tabla = tabla_con_fila_z(-15, -28, 0, 1)

    entrada = elegir_variable_entra(tabla, prueba_optimalidad(tabla, "max"))

    assert entrada.columna == 1
    assert entrada.valor == -28
    assert not entrada.hay_empate


def test_al_minimizar_entra_el_mayor_positivo() -> None:
    tabla = tabla_con_fila_z(3, 5, "11/2", -1)

    entrada = elegir_variable_entra(tabla, prueba_optimalidad(tabla, "min"))

    assert entrada.columna == 2
    assert entrada.valor == Fraction(11, 2)


def test_en_empate_entra_la_primera_columna() -> None:
    tabla = tabla_con_fila_z(0, -5, 2, -5)

    entrada = elegir_variable_entra(tabla, prueba_optimalidad(tabla, "max"))

    assert entrada.columna == 1
    assert entrada.empatadas == (1, 3)
    assert entrada.hay_empate


def test_no_elige_si_la_tabla_ya_es_optima() -> None:
    tabla = tabla_con_fila_z(0, 1)

    with pytest.raises(ValueError, match="ya es óptima"):
        elegir_variable_entra(tabla, prueba_optimalidad(tabla, "max"))
