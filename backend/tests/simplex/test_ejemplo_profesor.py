"""Ejemplo del profesor resuelto con Dos Fases, en Max, en Min y en la variante 2b (PLAN.md §10).

La comparación tabla por tabla con la calculadora de referencia queda para cuando el equipo
copie sus tablas.
"""

from fractions import Fraction
from typing import Any

from app.schemas.problema import Problema
from app.schemas.solucion import Estado
from app.simplex.dos_fases import resolver_dos_fases
from app.simplex.pasos import (
    PasoFinFase1,
    PasoInicioFase2,
    PasoLecturaResultado,
    PasoTablaInicial,
    PasoVariableEntra,
    PasoVariableSale,
)
from app.simplex.simplex_normal import Desarrollo


def v(*valores: int | str) -> tuple[Fraction, ...]:
    return tuple(Fraction(valor) for valor in valores)


def ejemplo(objetivo: str, restriccion_2: list[str] | None = None) -> Problema:
    """Max o Min 10x1 + 15x2; x1 ≤ 400; 15x1 + 20x2 ≥ 500; 8x2 = 100."""
    datos: dict[str, Any] = {
        "objetivo": objetivo,
        "coef_objetivo": ["10", "15"],
        "restricciones": [
            {"coeficientes": ["1", ""], "signo": "<=", "lado_derecho": "400"},
            {"coeficientes": restriccion_2 or ["15", "20"], "signo": ">=", "lado_derecho": "500"},
            {"coeficientes": ["", "8"], "signo": "=", "lado_derecho": "100"},
        ],
    }
    return Problema.model_validate(datos)


def entran_y_salen(desarrollo: Desarrollo, fase: int) -> list[tuple[str, str]]:
    pasos = [paso for paso in desarrollo.pasos if paso.fase == fase]
    entran = [p for p in pasos if isinstance(p, PasoVariableEntra)]
    salen = [p for p in pasos if isinstance(p, PasoVariableSale)]
    return [
        (salida.tabla.columnas[entrada.entrada.columna], salida.sale)
        for entrada, salida in zip(entran, salen, strict=True)
        if salida.tabla is not None
    ]


def test_maximizar_da_el_resultado_del_plan() -> None:
    desarrollo = resolver_dos_fases(ejemplo("max"))

    assert desarrollo.estado == Estado.OPTIMO
    assert desarrollo.resultado is not None
    assert desarrollo.resultado.variables == {"x1": 400, "x2": Fraction(25, 2)}
    assert desarrollo.resultado.holguras == {"S1": 0, "S2": 5750}
    assert desarrollo.resultado.z == Fraction(8375, 2)


def test_maximizar_sigue_las_iteraciones_del_profesor() -> None:
    desarrollo = resolver_dos_fases(ejemplo("max"))

    assert entran_y_salen(desarrollo, 1) == [("x2", "A2"), ("x1", "A1")]
    assert entran_y_salen(desarrollo, 2) == [("S2", "S1")]


def test_la_fase_1_empieza_con_la_tabla_del_profesor() -> None:
    desarrollo = resolver_dos_fases(ejemplo("max"))

    inicial = next(p for p in desarrollo.pasos if isinstance(p, PasoTablaInicial))
    assert inicial.fase == 1
    assert inicial.tabla is not None
    assert inicial.tabla.cj == v(0, 0, 0, 0, -1, -1)
    assert inicial.tabla.base == ("S1", "A1", "A2")


def test_al_pasar_a_la_fase_2_se_eliminan_las_artificiales() -> None:
    desarrollo = resolver_dos_fases(ejemplo("max"))

    fin = next(p for p in desarrollo.pasos if isinstance(p, PasoFinFase1))
    inicio = next(p for p in desarrollo.pasos if isinstance(p, PasoInicioFase2))
    assert fin.valor_w == 0
    assert fin.eliminadas == ("A1", "A2")
    assert inicio.fase == 2
    assert inicio.tabla is not None
    assert inicio.tabla.columnas == ("x1", "x2", "S1", "S2")
    assert inicio.cj == v(10, 15, 0, 0)
    assert inicio.tabla.cb == v(0, 10, 15)


def test_minimizar_termina_la_fase_2_sin_iterar() -> None:
    desarrollo = resolver_dos_fases(ejemplo("min"))

    assert desarrollo.estado == Estado.OPTIMO
    assert desarrollo.resultado is not None
    assert desarrollo.resultado.variables == {"x1": Fraction(50, 3), "x2": Fraction(25, 2)}
    assert desarrollo.resultado.z == Fraction(2125, 6)
    assert entran_y_salen(desarrollo, 2) == []


def test_variante_2b_con_coeficiente_en_blanco() -> None:
    desarrollo = resolver_dos_fases(ejemplo("min", ["15", ""]))

    assert desarrollo.resultado is not None
    assert desarrollo.resultado.variables == {"x1": Fraction(100, 3), "x2": Fraction(25, 2)}
    assert desarrollo.resultado.z == Fraction(3125, 6)


def test_la_lectura_del_resultado_no_incluye_artificiales() -> None:
    desarrollo = resolver_dos_fases(ejemplo("max"))

    lectura = next(p for p in desarrollo.pasos if isinstance(p, PasoLecturaResultado))
    assert not any(nombre.startswith("A") for nombre in lectura.valores)
