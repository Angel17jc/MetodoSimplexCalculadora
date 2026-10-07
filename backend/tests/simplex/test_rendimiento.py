"""Casos 14 y 15 de PLAN.md §16: problemas de 5 × 5 y 6 × 6 (el máximo) resueltos rápido.

Los problemas se generan con una semilla fija, así cada corrida usa los mismos datos. Se
comparan el estado y el valor óptimo con scipy.optimize.linprog.
"""

import random
import time
from fractions import Fraction
from typing import Any

import pytest
from scipy.optimize import linprog

from app.schemas.problema import MAX_RESTRICCIONES, MAX_VARIABLES, Problema
from app.schemas.solucion import Estado
from app.simplex.dos_fases import resolver_dos_fases
from app.simplex.explicador import explicar
from app.simplex.simplex_normal import Desarrollo, RequiereDosFasesError, resolver_simplex_normal

LIMITE_SEGUNDOS = 1.0
ESTADO_SCIPY = {0: "optimo", 2: Estado.INFACTIBLE, 3: Estado.NO_ACOTADO}


def generar(semilla: int, variables: int, restricciones: int) -> Problema:
    """Coeficientes enteros entre −3 y 9, signos ≤, ≥ e = y lados derechos entre 0 y 30."""
    azar = random.Random(semilla)
    datos: dict[str, Any] = {
        "objetivo": azar.choice(["max", "min"]),
        "coef_objetivo": [str(azar.randint(-3, 9)) for _ in range(variables)],
        "restricciones": [
            {
                "coeficientes": [str(azar.randint(-3, 9)) for _ in range(variables)],
                "signo": azar.choices(["<=", ">=", "="], weights=[6, 3, 1])[0],
                "lado_derecho": str(azar.randint(0, 30)),
            }
            for _ in range(restricciones)
        ],
    }
    return Problema.model_validate(datos)


def resolver(problema: Problema) -> Desarrollo:
    try:
        return resolver_simplex_normal(problema)
    except RequiereDosFasesError:
        return resolver_dos_fases(problema)


def resolver_con_scipy(problema: Problema) -> tuple[int, float | None]:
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
        c=[signo * float(c) for c in problema.coef_objetivo],
        A_ub=a_ub or None,
        b_ub=b_ub or None,
        A_eq=a_eq or None,
        b_eq=b_eq or None,
        bounds=(0, None),
        method="highs",
    )
    valor = None if resultado.fun is None else signo * float(resultado.fun)
    return int(resultado.status), valor


@pytest.mark.parametrize("tamano", [(5, 5), (MAX_VARIABLES, MAX_RESTRICCIONES)])
@pytest.mark.parametrize("semilla", range(20))
def test_coincide_con_scipy_en_menos_de_un_segundo(semilla: int, tamano: tuple[int, int]) -> None:
    problema = generar(semilla, *tamano)

    inicio = time.perf_counter()
    respuesta = explicar(resolver(problema))
    segundos = time.perf_counter() - inicio

    assert segundos < LIMITE_SEGUNDOS
    estado_scipy, z_scipy = resolver_con_scipy(problema)
    esperado = ESTADO_SCIPY[estado_scipy]
    if esperado == "optimo":
        assert respuesta.estado in (Estado.OPTIMO, Estado.MULTIPLES_OPTIMOS)
        assert respuesta.resultado is not None
        assert float(Fraction(respuesta.resultado.z)) == pytest.approx(z_scipy)
    else:
        assert respuesta.estado == esperado
