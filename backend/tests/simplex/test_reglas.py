from fractions import Fraction

import pytest

from app.simplex.reglas import (
    columnas_con_optimos_multiples,
    elegir_variable_entra,
    elegir_variable_sale,
    es_no_acotado,
    prueba_optimalidad,
    prueba_razon,
)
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


def tabla_profesor() -> Tabla:
    """Tabla inicial de Fase 1 del ejemplo del profesor (PLAN.md §10)."""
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


def test_razon_divide_b_entre_la_columna_y_descarta_los_ceros() -> None:
    razones = prueba_razon(tabla_profesor(), 1)

    assert [razon.resultado for razon in razones] == [None, 25, Fraction(25, 2)]
    assert razones[0].motivo == "cero"
    assert not razones[0].participa
    assert razones[2].b == 100
    assert razones[2].valor == 8


def test_razon_descarta_los_negativos() -> None:
    razones = prueba_razon(tabla_profesor(), 3)

    assert razones[1].motivo == "negativo"
    assert not any(razon.participa for razon in razones)


def test_sale_la_fila_con_la_menor_razon() -> None:
    salida = elegir_variable_sale(prueba_razon(tabla_profesor(), 1))

    assert salida.fila == 2
    assert salida.razon == Fraction(25, 2)
    assert not salida.hay_empate


def test_razon_cero_participa_cuando_b_es_cero() -> None:
    tabla = tabla_profesor().con_fila(1, v(15, 20, 0, -1, 1, 0, 0))

    salida = elegir_variable_sale(prueba_razon(tabla, 1))

    assert salida.fila == 1
    assert salida.razon == 0


def test_en_empate_sale_la_primera_fila() -> None:
    tabla = tabla_profesor().con_fila(1, v(15, 8, 0, -1, 1, 0, 100))

    salida = elegir_variable_sale(prueba_razon(tabla, 1))

    assert salida.fila == 1
    assert salida.empatadas == (1, 2)
    assert salida.hay_empate


def test_detecta_no_acotado_si_ninguna_fila_participa() -> None:
    assert es_no_acotado(prueba_razon(tabla_profesor(), 3))
    assert not es_no_acotado(prueba_razon(tabla_profesor(), 1))


def test_no_elige_salida_si_ninguna_fila_participa() -> None:
    with pytest.raises(ValueError, match="no es acotado"):
        elegir_variable_sale(prueba_razon(tabla_profesor(), 3))


def test_optimos_multiples_con_no_basica_en_cero() -> None:
    tabla = Tabla(
        columnas=("x1", "x2", "H1", "H2", "A1"),
        cj=v(2, 4, 0, 0, 0),
        base=("x2", "H2"),
        cb=v(4, 0),
        b=v("5/2", "3/2"),
        matriz=(v("1/2", 1, "1/2", 0, 0), v("1/2", 0, "-1/2", 1, 0)),
        fila_z=v(0, 0, 2, 0, 0),
        valor_z=Fraction(10),
    )

    assert columnas_con_optimos_multiples(tabla) == (0,)


def test_sin_optimos_multiples_si_la_tabla_es_degenerada() -> None:
    """Con b = 0 en la fila que saldría, x1 entraría valiendo 0: misma solución, otra base."""
    tabla = Tabla(
        columnas=("x1", "x2", "H1", "H2"),
        cj=v(2, 4, 0, 0),
        base=("x2", "H2"),
        cb=v(4, 0),
        b=v("5/2", 0),
        matriz=(v("1/2", 1, "1/2", 0), v("1/2", 0, "-1/2", 1)),
        fila_z=v(0, 0, 2, 0),
        valor_z=Fraction(10),
    )

    assert columnas_con_optimos_multiples(tabla) == ()


def test_optimos_multiples_si_la_columna_no_tiene_valores_positivos() -> None:
    """Sin ningún valor > 0, x1 crece sin límite sin mover Z: la cara óptima es infinita."""
    tabla = Tabla(
        columnas=("x1", "x2", "H1", "H2"),
        cj=v(2, 4, 0, 0),
        base=("x2", "H2"),
        cb=v(4, 0),
        b=v("5/2", "3/2"),
        matriz=(v(-1, 1, "1/2", 0), v(0, 0, "-1/2", 1)),
        fila_z=v(0, 0, 2, 0),
        valor_z=Fraction(10),
    )

    assert columnas_con_optimos_multiples(tabla) == (0,)


def test_sin_optimos_multiples_si_las_no_basicas_son_distintas_de_cero() -> None:
    tabla = tabla_con_fila_z(0, 3)

    assert columnas_con_optimos_multiples(tabla) == ()
