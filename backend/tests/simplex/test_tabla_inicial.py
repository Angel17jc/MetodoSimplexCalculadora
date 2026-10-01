from fractions import Fraction

import pytest

from app.schemas.problema import Problema
from app.simplex.forma_extendida import construir_forma_extendida
from app.simplex.tabla_inicial import calcular_fila_z_inicial, construir_tabla_inicial


def v(*valores: int | str) -> tuple[Fraction, ...]:
    return tuple(Fraction(valor) for valor in valores)


def caso_3() -> Problema:
    """Max 3x1 + 5x2; x1 ≤ 4; 2x2 ≤ 12; 3x1 + 2x2 ≤ 18."""
    return Problema.model_validate(
        {
            "objetivo": "max",
            "coef_objetivo": ["3", "5"],
            "restricciones": [
                {"coeficientes": ["1", ""], "signo": "<=", "lado_derecho": "4"},
                {"coeficientes": ["", "2"], "signo": "<=", "lado_derecho": "12"},
                {"coeficientes": ["3", "2"], "signo": "<=", "lado_derecho": "18"},
            ],
        }
    )


def test_tabla_inicial_tiene_cj_cb_y_las_holguras_como_base() -> None:
    problema = caso_3()

    tabla = construir_tabla_inicial(construir_forma_extendida(problema), problema.coef_objetivo)

    assert tabla.columnas == ("x1", "x2", "S1", "S2", "S3")
    assert tabla.cj == v(3, 5, 0, 0, 0)
    assert tabla.base == ("S1", "S2", "S3")
    assert tabla.cb == v(0, 0, 0)
    assert tabla.b == v(4, 12, 18)
    assert tabla.matriz[2] == v(3, 2, 0, 0, 1)


def test_tabla_inicial_deja_la_fila_z_en_cero() -> None:
    problema = caso_3()

    tabla = construir_tabla_inicial(construir_forma_extendida(problema), problema.coef_objetivo)

    assert tabla.fila_z_completa() == v(0, 0, 0, 0, 0, 0)


def test_tabla_inicial_rechaza_coeficientes_de_mas() -> None:
    forma = construir_forma_extendida(caso_3())

    with pytest.raises(ValueError, match="un coeficiente"):
        construir_tabla_inicial(forma, v(3, 5, 1))


def test_fila_z_inicial_multiplica_cj_por_menos_uno() -> None:
    problema = caso_3()
    tabla = construir_tabla_inicial(construir_forma_extendida(problema), problema.coef_objetivo)

    con_z = calcular_fila_z_inicial(tabla)

    assert con_z.fila_z == v(-3, -5, 0, 0, 0)
    assert con_z.valor_z == 0
    assert tabla.fila_z == v(0, 0, 0, 0, 0)


def test_fila_z_inicial_al_minimizar_queda_con_el_signo_contrario() -> None:
    problema = caso_3()
    problema.objetivo = "min"
    problema.coef_objetivo = list(v(-3, "5/2"))
    tabla = construir_tabla_inicial(construir_forma_extendida(problema), problema.coef_objetivo)

    assert calcular_fila_z_inicial(tabla).fila_z == v(3, "-5/2", 0, 0, 0)


def test_fila_z_inicial_rechaza_basicas_con_cb_distinto_de_cero() -> None:
    problema = caso_3()
    tabla = construir_tabla_inicial(construir_forma_extendida(problema), problema.coef_objetivo)

    with pytest.raises(ValueError, match="Cb = 0"):
        calcular_fila_z_inicial(tabla.con_basica(0, 0))
