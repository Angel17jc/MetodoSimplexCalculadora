"""Casos de PLAN.md §16 que resuelve el simplex normal, comparados con scipy.optimize.linprog.

SciPy solo se usa en las pruebas: confirma el valor óptimo, no el desarrollo.
"""

from fractions import Fraction
from typing import Any

import pytest
from scipy.optimize import linprog

from app.schemas.problema import Problema
from app.schemas.solucion import Estado
from app.simplex.simplex_normal import resolver_simplex_normal

ESTADO_NO_ACOTADO_SCIPY = 3

RESTRICCIONES_CASO_3 = [
    {"coeficientes": ["1", "0"], "signo": "<=", "lado_derecho": "4"},
    {"coeficientes": ["0", "2"], "signo": "<=", "lado_derecho": "12"},
    {"coeficientes": ["3", "2"], "signo": "<=", "lado_derecho": "18"},
]

CASOS: dict[str, dict[str, Any]] = {
    "caso 3": {
        "objetivo": "max",
        "coef_objetivo": ["3", "5"],
        "restricciones": RESTRICCIONES_CASO_3,
    },
    "caso 5": {
        "objetivo": "min",
        "coef_objetivo": ["-3", "-5"],
        "restricciones": RESTRICCIONES_CASO_3,
    },
    "caso 7": {
        "objetivo": "max",
        "coef_objetivo": ["1", "1"],
        "restricciones": [{"coeficientes": ["1", "-1"], "signo": "<=", "lado_derecho": "1"}],
    },
    "caso 8": {
        "objetivo": "max",
        "coef_objetivo": ["2", "4"],
        "restricciones": [
            {"coeficientes": ["1", "2"], "signo": "<=", "lado_derecho": "5"},
            {"coeficientes": ["1", "1"], "signo": "<=", "lado_derecho": "4"},
        ],
    },
}

ESPERADO = {
    "caso 3": (Estado.OPTIMO, Fraction(36)),
    "caso 5": (Estado.OPTIMO, Fraction(-36)),
    "caso 7": (Estado.NO_ACOTADO, None),
    "caso 8": (Estado.MULTIPLES_OPTIMOS, Fraction(10)),
}


def resolver_con_scipy(problema: Problema) -> tuple[int, float | None]:
    """linprog solo minimiza: al maximizar se minimiza −Z y se cambia el signo del resultado."""
    signo = -1 if problema.objetivo == "max" else 1
    resultado = linprog(
        c=[signo * float(coef) for coef in problema.coef_objetivo],
        A_ub=[[float(a) for a in r.coeficientes] for r in problema.restricciones],
        b_ub=[float(r.lado_derecho) for r in problema.restricciones],
        bounds=(0, None),
        method="highs",
    )
    valor = None if resultado.fun is None else signo * float(resultado.fun)
    return int(resultado.status), valor


@pytest.mark.parametrize("nombre", list(CASOS))
def test_coincide_con_scipy(nombre: str) -> None:
    problema = Problema.model_validate(CASOS[nombre])
    estado_esperado, z_esperado = ESPERADO[nombre]

    desarrollo = resolver_simplex_normal(problema)
    estado_scipy, z_scipy = resolver_con_scipy(problema)

    assert desarrollo.estado == estado_esperado
    if estado_esperado == Estado.NO_ACOTADO:
        assert estado_scipy == ESTADO_NO_ACOTADO_SCIPY
        assert desarrollo.resultado is None
        return
    assert desarrollo.resultado is not None
    assert desarrollo.resultado.z == z_esperado
    assert z_scipy == pytest.approx(float(desarrollo.resultado.z))


def test_caso_3_tiene_los_valores_esperados() -> None:
    resultado = resolver_simplex_normal(Problema.model_validate(CASOS["caso 3"])).resultado

    assert resultado is not None
    assert resultado.variables == {"x1": 2, "x2": 6}
