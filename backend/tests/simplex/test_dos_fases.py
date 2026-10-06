from fractions import Fraction

import pytest

from app.schemas.problema import Problema
from app.simplex.comprobacion import comprobar_zj
from app.simplex.dos_fases import (
    anular_basicas,
    construir_tabla_fase_1,
    preparar_fila_objetivo,
)
from app.simplex.forma_extendida import construir_forma_extendida


def v(*valores: int | str) -> tuple[Fraction, ...]:
    return tuple(Fraction(valor) for valor in valores)


def ejemplo_profesor() -> Problema:
    """Max 10x1 + 15x2; x1 ≤ 400; 15x1 + 20x2 ≥ 500; 8x2 = 100."""
    return Problema.model_validate(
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


def test_fase_1_tiene_cj_menos_uno_en_las_artificiales() -> None:
    tabla = construir_tabla_fase_1(construir_forma_extendida(ejemplo_profesor()))

    assert tabla.nombre_objetivo == "W"
    assert tabla.columnas == ("x1", "x2", "S1", "S2", "A1", "A2")
    assert tabla.cj == v(0, 0, 0, 0, -1, -1)
    assert tabla.base == ("S1", "A1", "A2")
    assert tabla.cb == v(0, -1, -1)
    assert tabla.b == v(400, 500, 100)


def test_fase_1_rechaza_problemas_sin_artificiales() -> None:
    problema = ejemplo_profesor()
    problema.restricciones = problema.restricciones[:1]

    with pytest.raises(ValueError, match="artificiales"):
        construir_tabla_fase_1(construir_forma_extendida(problema))


def test_fila_w_inicial_es_cero_menos_w() -> None:
    tabla = construir_tabla_fase_1(construir_forma_extendida(ejemplo_profesor()))

    preparacion = preparar_fila_objetivo(tabla)

    assert preparacion.inicial.fila_z_completa() == v(0, 0, 0, 0, 1, 1, 0)


def test_anula_cada_artificial_basica_con_una_operacion_de_fila() -> None:
    tabla = construir_tabla_fase_1(construir_forma_extendida(ejemplo_profesor()))

    operaciones = preparar_fila_objetivo(tabla).operaciones

    assert [op.fila_pivote for op in operaciones] == [1, 2]
    assert [op.factor for op in operaciones] == list(v(-1, -1))
    assert operaciones[0].despues == v(-15, -20, 0, 1, 0, 1, -500)
    assert operaciones[1].despues == v(-15, -28, 0, 1, 0, 0, -600)


def test_tabla_inicial_de_fase_1_del_ejemplo_del_profesor() -> None:
    tabla = preparar_fila_objetivo(
        construir_tabla_fase_1(construir_forma_extendida(ejemplo_profesor()))
    ).tabla

    assert tabla.matriz == (
        v(1, 0, 1, 0, 0, 0),
        v(15, 20, 0, -1, 1, 0),
        v(0, 8, 0, 0, 0, 1),
    )
    assert tabla.fila_z_completa() == v(-15, -28, 0, 1, 0, 0, -600)
    assert comprobar_zj(tabla).coincide


def test_no_opera_las_filas_cuya_basica_ya_tiene_cero() -> None:
    tabla = construir_tabla_fase_1(construir_forma_extendida(ejemplo_profesor()))

    assert anular_basicas(tabla) == ()
