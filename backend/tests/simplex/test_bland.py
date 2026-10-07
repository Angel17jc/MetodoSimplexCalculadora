"""Regla de Bland: se activa cuando una base se repite y garantiza que el simplex termina."""

from fractions import Fraction

import pytest
from scipy.optimize import linprog

from app.schemas.pasos import TipoPaso
from app.schemas.problema import Problema
from app.simplex.explicador import explicar
from app.simplex.iteracion import DetectorCiclos
from app.simplex.pasos import PasoCicloBland, PasoVariableEntra
from app.simplex.reglas import (
    elegir_variable_entra,
    elegir_variable_sale,
    prueba_optimalidad,
    prueba_razon,
)
from app.simplex.simplex_normal import resolver_simplex_normal
from app.simplex.tabla import Tabla


def v(*valores: int | str) -> tuple[Fraction, ...]:
    return tuple(Fraction(valor) for valor in valores)


def beale() -> Problema:
    """Ejemplo de Beale (1955): con la regla del más negativo el simplex cicla."""
    return Problema.model_validate(
        {
            "objetivo": "max",
            "coef_objetivo": ["3/4", "-20", "1/2", "-6"],
            "restricciones": [
                {"coeficientes": ["1/4", "-8", "-1", "9"], "signo": "<=", "lado_derecho": "0"},
                {"coeficientes": ["1/2", "-12", "-1/2", "3"], "signo": "<=", "lado_derecho": "0"},
                {"coeficientes": ["", "", "1", ""], "signo": "<=", "lado_derecho": "1"},
            ],
        }
    )


def tabla_con_empate() -> Tabla:
    """Fila Z [0, −5, −1, −5]; x2 empata en la razón (0) en las filas de S2 y S1."""
    return Tabla(
        columnas=("x1", "x2", "S1", "S2"),
        cj=v(0, 5, 1, 5),
        base=("S2", "S1"),
        cb=v(0, 0),
        b=v(0, 0),
        matriz=(v(0, 1, 0, 1), v(0, 2, 1, 0)),
        fila_z=v(0, -5, -1, -5),
        valor_z=Fraction(0),
    )


def test_bland_entra_la_primera_columna_que_mejora() -> None:
    tabla = tabla_con_empate()
    optimalidad = prueba_optimalidad(tabla, "max")

    assert elegir_variable_entra(tabla, optimalidad).columna == 1
    bland = elegir_variable_entra(tabla, optimalidad, bland=True)
    assert (bland.columna, bland.valor, bland.bland) == (1, Fraction(-5), True)


def test_bland_sale_la_basica_de_menor_indice() -> None:
    tabla = tabla_con_empate()
    razones = prueba_razon(tabla, 1)

    assert elegir_variable_sale(razones).fila == 0
    bland = elegir_variable_sale(razones, indices_base=[3, 2])
    assert bland.fila == 1
    assert bland.empatadas == (0, 1)
    assert bland.bland


def test_detector_avisa_cuando_una_base_se_repite() -> None:
    tabla = tabla_con_empate()
    detector = DetectorCiclos()

    assert not detector.repite(tabla)
    assert not detector.repite(tabla.con_basica(0, 0))
    assert detector.repite(tabla)


def test_beale_termina_con_bland_y_coincide_con_scipy() -> None:
    desarrollo = resolver_simplex_normal(beale())

    assert desarrollo.resultado is not None
    assert desarrollo.resultado.variables == {"x1": 1, "x2": 0, "x3": 1, "x4": 0}
    assert desarrollo.resultado.z == Fraction(5, 4)
    scipy = linprog(
        c=[-0.75, 20, -0.5, 6],
        A_ub=[[0.25, -8, -1, 9], [0.5, -12, -0.5, 3], [0, 0, 1, 0]],
        b_ub=[0, 0, 1],
        bounds=(0, None),
        method="highs",
    )
    assert -scipy.fun == pytest.approx(1.25)


def test_beale_registra_el_ciclo_y_luego_usa_bland() -> None:
    pasos = resolver_simplex_normal(beale()).pasos

    ciclos = [paso for paso in pasos if isinstance(paso, PasoCicloBland)]
    assert len(ciclos) == 1
    assert set(ciclos[0].base) == {"S1", "S2", "S3"}
    despues = pasos[pasos.index(ciclos[0]) :]
    entradas = [paso.entrada for paso in despues if isinstance(paso, PasoVariableEntra)]
    assert entradas
    assert all(entrada.bland for entrada in entradas)


def test_beale_explica_el_ciclo() -> None:
    respuesta = explicar(resolver_simplex_normal(beale()))

    ciclo = next(paso for paso in respuesta.pasos if paso.titulo.startswith("Ciclo detectado"))
    assert ciclo.tipo == TipoPaso.CASO_ESPECIAL
    assert ciclo.texto.startswith("La base S1, S2 y S3 ya apareció en una tabla anterior")
    entra = respuesta.pasos[ciclo.indice + 2]
    assert entra.texto.startswith("Entra x1 por la regla de Bland")
