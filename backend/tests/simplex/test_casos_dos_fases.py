"""Casos de PLAN.md §16 que necesitan Dos Fases, comparados con scipy.optimize.linprog.

SciPy solo se usa en las pruebas: confirma el valor óptimo, no el desarrollo.
"""

from fractions import Fraction
from typing import Any

import pytest
from scipy.optimize import linprog

from app.schemas.pasos import TipoPaso
from app.schemas.problema import Problema
from app.schemas.solucion import Estado
from app.simplex.dos_fases import resolver_dos_fases
from app.simplex.explicador import explicar
from app.simplex.pasos import PasoCasoEspecial, PasoFilaRedundante
from app.simplex.simplex_normal import resolver_simplex_normal

ESTADO_INFACTIBLE_SCIPY = 2


def restriccion(coeficientes: list[str], signo: str, lado_derecho: str) -> dict[str, Any]:
    return {"coeficientes": coeficientes, "signo": signo, "lado_derecho": lado_derecho}


CASOS: dict[str, dict[str, Any]] = {
    "caso 4": {
        "objetivo": "min",
        "coef_objetivo": ["4", "1"],
        "restricciones": [
            restriccion(["3", "1"], "=", "3"),
            restriccion(["4", "3"], ">=", "6"),
            restriccion(["1", "2"], "<=", "4"),
        ],
    },
    "caso 6": {
        "objetivo": "max",
        "coef_objetivo": ["1", "1"],
        "restricciones": [
            restriccion(["1", "1"], "<=", "2"),
            restriccion(["1", "1"], ">=", "4"),
        ],
    },
    "caso 10": {
        "objetivo": "min",
        "coef_objetivo": ["2", "3"],
        "restricciones": [
            restriccion(["-1", "-1"], "<=", "-2"),
            restriccion(["1", ""], "<=", "3"),
        ],
    },
    "caso 11": {
        "objetivo": "max",
        "coef_objetivo": ["3", "2"],
        "restricciones": [
            restriccion(["1", "1"], "=", "2"),
            restriccion(["1", "1"], "=", "2"),
            restriccion(["1", ""], "<=", "1"),
        ],
    },
}

ESPERADO = {
    "caso 4": (Estado.OPTIMO, Fraction(17, 5)),
    "caso 6": (Estado.INFACTIBLE, None),
    "caso 10": (Estado.OPTIMO, Fraction(4)),
    "caso 11": (Estado.OPTIMO, Fraction(5)),
}


def resolver_con_scipy(problema: Problema) -> tuple[int, float | None]:
    """linprog minimiza con A_ub·x ≤ b_ub y A_eq·x = b_eq: las ≥ se multiplican por −1."""
    signo = -1 if problema.objetivo == "max" else 1
    a_ub: list[list[float]] = []
    b_ub: list[float] = []
    a_eq: list[list[float]] = []
    b_eq: list[float] = []
    for r in problema.restricciones:
        fila = [float(a) for a in r.coeficientes]
        if r.signo == "=":
            a_eq.append(fila)
            b_eq.append(float(r.lado_derecho))
        else:
            factor = -1 if r.signo == ">=" else 1
            a_ub.append([factor * a for a in fila])
            b_ub.append(factor * float(r.lado_derecho))
    resultado = linprog(
        c=[signo * float(coef) for coef in problema.coef_objetivo],
        A_ub=a_ub or None,
        b_ub=b_ub or None,
        A_eq=a_eq or None,
        b_eq=b_eq or None,
        bounds=(0, None),
        method="highs",
    )
    valor = None if resultado.fun is None else signo * float(resultado.fun)
    return int(resultado.status), valor


@pytest.mark.parametrize("nombre", list(CASOS))
def test_coincide_con_scipy(nombre: str) -> None:
    problema = Problema.model_validate(CASOS[nombre])
    estado_esperado, z_esperado = ESPERADO[nombre]

    desarrollo = resolver_dos_fases(problema)
    estado_scipy, z_scipy = resolver_con_scipy(problema)

    assert desarrollo.estado == estado_esperado
    if z_esperado is None:
        assert desarrollo.resultado is None
        assert estado_scipy == ESTADO_INFACTIBLE_SCIPY
    else:
        assert desarrollo.resultado is not None
        assert desarrollo.resultado.z == z_esperado
        assert z_scipy == pytest.approx(float(z_esperado))


def test_caso_4_da_los_valores_del_plan() -> None:
    desarrollo = resolver_dos_fases(Problema.model_validate(CASOS["caso 4"]))

    assert desarrollo.resultado is not None
    assert desarrollo.resultado.variables == {"x1": Fraction(2, 5), "x2": Fraction(9, 5)}


def test_caso_6_explica_que_es_infactible_y_no_pasa_a_la_fase_2() -> None:
    desarrollo = resolver_dos_fases(Problema.model_validate(CASOS["caso 6"]))

    ultimo = desarrollo.pasos[-1]
    assert isinstance(ultimo, PasoCasoEspecial)
    assert ultimo.estado == Estado.INFACTIBLE
    assert ultimo.tabla is not None
    assert [ultimo.tabla.columnas[c] for c in ultimo.columnas] == ["A1"]
    assert all(paso.fase != 2 for paso in desarrollo.pasos)


def test_caso_9_blanco_es_igual_a_cero() -> None:
    con_ceros = Problema.model_validate(
        {
            "objetivo": "min",
            "coef_objetivo": ["10", "15"],
            "restricciones": [
                restriccion(["1", "0"], "<=", "400"),
                restriccion(["15", "0"], ">=", "500"),
                restriccion(["0", "8"], "=", "100"),
            ],
        }
    )
    con_blancos = Problema.model_validate(
        {
            "objetivo": "min",
            "coef_objetivo": ["10", "15"],
            "restricciones": [
                restriccion(["1", ""], "<=", "400"),
                restriccion(["15", ""], ">=", "500"),
                restriccion(["", "8"], "=", "100"),
            ],
        }
    )

    assert resolver_dos_fases(con_blancos).pasos == resolver_dos_fases(con_ceros).pasos


def test_caso_10_lado_derecho_negativo_pasa_a_dos_fases() -> None:
    desarrollo = resolver_dos_fases(Problema.model_validate(CASOS["caso 10"]))

    assert desarrollo.clasificacion.tipo == "extendido"
    assert desarrollo.resultado is not None
    assert desarrollo.resultado.variables == {"x1": 2, "x2": 0}


def test_caso_11_elimina_la_restriccion_repetida() -> None:
    desarrollo = resolver_dos_fases(Problema.model_validate(CASOS["caso 11"]))

    redundantes = [p for p in desarrollo.pasos if isinstance(p, PasoFilaRedundante)]
    assert [(p.artificial, p.nombre[:2]) for p in redundantes] == [("A2", "R2")]
    assert desarrollo.resultado is not None
    assert desarrollo.resultado.variables == {"x1": 1, "x2": 1}


def test_caso_12_empate_en_entrada_y_en_salida() -> None:
    """Max 3x1 + 3x2; x1 ≤ 2; x1 + x2 ≤ 2: x1 y x2 empatan al entrar y H1 y H2 al salir."""
    problema = Problema.model_validate(
        {
            "objetivo": "max",
            "coef_objetivo": ["3", "3"],
            "restricciones": [
                restriccion(["1", ""], "<=", "2"),
                restriccion(["1", "1"], "<=", "2"),
            ],
        }
    )

    respuesta = explicar(resolver_simplex_normal(problema))

    entra = next(p for p in respuesta.pasos if p.tipo == TipoPaso.VARIABLE_ENTRA)
    sale = next(p for p in respuesta.pasos if p.tipo == TipoPaso.VARIABLE_SALE)
    assert "x1 y x2 empatan con −3. Se elige x1 por estar primero." in entra.texto
    assert "el valor óptimo de Z es el mismo" in entra.texto
    assert "H1 y H2 empatan con razón 2. Se elige la primera fila (H1)." in sale.texto
    assert respuesta.resultado is not None
    assert respuesta.resultado.z == 6


def test_empate_en_la_fase_1_habla_de_w() -> None:
    problema = Problema.model_validate(
        {
            "objetivo": "min",
            "coef_objetivo": ["1", "1"],
            "restricciones": [
                restriccion(["1", "1"], ">=", "2"),
                restriccion(["1", "1"], ">=", "2"),
            ],
        }
    )

    respuesta = explicar(resolver_dos_fases(problema))

    entra = next(p for p in respuesta.pasos if p.tipo == TipoPaso.VARIABLE_ENTRA)
    assert entra.fase == 1
    assert "el valor óptimo de W es el mismo" in entra.texto


def test_no_anuncia_optimos_multiples_cuando_la_region_es_un_solo_punto() -> None:
    """De 2x1 + x2 = 4 sale x2 = 4 − 2x1; en R1 eso obliga a x1 ≥ 2, y x2 ≥ 0 a x1 ≤ 2.

    La región factible es el punto (2, 0). La tabla óptima queda degenerada y una no básica tiene
    0 en la fila Z, pero entraría valiendo 0: es otra base del mismo punto, no otra solución.
    """
    problema = Problema.model_validate(
        {
            "objetivo": "max",
            "coef_objetivo": ["2", "1"],
            "restricciones": [
                restriccion(["2", "3"], "<=", "4"),
                restriccion(["2", "1"], "=", "4"),
            ],
        }
    )

    desarrollo = resolver_dos_fases(problema)

    assert desarrollo.estado == Estado.OPTIMO
    assert not any(isinstance(paso, PasoCasoEspecial) for paso in desarrollo.pasos)
    assert desarrollo.resultado is not None
    assert desarrollo.resultado.z == 4
