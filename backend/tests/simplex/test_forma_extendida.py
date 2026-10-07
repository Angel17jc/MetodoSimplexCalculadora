from fractions import Fraction

import pytest

from app.schemas.problema import Problema
from app.simplex.forma_extendida import Agregadas, construir_forma_extendida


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
                {"coeficientes": ["0", "2"], "signo": "<=", "lado_derecho": "12"},
                {"coeficientes": ["3", "2"], "signo": "<=", "lado_derecho": "18"},
            ],
        }
    )


def test_agrega_una_holgura_por_restriccion_en_orden() -> None:
    forma = construir_forma_extendida(caso_3())

    assert forma.variables == ("x1", "x2")
    assert forma.holguras == ("S1", "S2", "S3")
    assert forma.columnas == ("x1", "x2", "S1", "S2", "S3")


def test_las_holguras_forman_la_matriz_identidad() -> None:
    forma = construir_forma_extendida(caso_3())

    assert forma.matriz == (
        v(1, 0, 1, 0, 0),
        v(0, 2, 0, 1, 0),
        v(3, 2, 0, 0, 1),
    )
    assert forma.b == v(4, 12, 18)


def test_acepta_coeficientes_fraccionarios() -> None:
    problema = Problema.model_validate(
        {
            "objetivo": "min",
            "coef_objetivo": ["1"],
            "restricciones": [{"coeficientes": ["3/4"], "signo": "<=", "lado_derecho": "0.5"}],
        }
    )

    forma = construir_forma_extendida(problema)

    assert forma.matriz == (v("3/4", 1),)
    assert forma.b == v("1/2")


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


def test_ejemplo_del_profesor_agrega_holgura_exceso_y_artificiales() -> None:
    forma = construir_forma_extendida(ejemplo_profesor())

    assert forma.columnas == ("x1", "x2", "S1", "S2", "A1", "A2")
    assert forma.agregadas == (
        Agregadas(holgura="S1"),
        Agregadas(holgura="S2", artificial="A1"),
        Agregadas(artificial="A2"),
    )


def test_el_exceso_se_resta_y_la_artificial_se_suma() -> None:
    forma = construir_forma_extendida(ejemplo_profesor())

    assert forma.matriz == (
        v(1, 0, 1, 0, 0, 0),
        v(15, 20, 0, -1, 1, 0),
        v(0, 8, 0, 0, 0, 1),
    )
    assert forma.b == v(400, 500, 100)


def test_la_base_inicial_es_la_artificial_o_la_holgura_de_cada_fila() -> None:
    forma = construir_forma_extendida(ejemplo_profesor())

    assert forma.base == ("S1", "A1", "A2")


def test_numera_holguras_y_artificiales_por_separado() -> None:
    """Caso 4: 3x1 + x2 = 3; 4x1 + 3x2 ≥ 6; x1 + 2x2 ≤ 4."""
    problema = Problema.model_validate(
        {
            "objetivo": "min",
            "coef_objetivo": ["4", "1"],
            "restricciones": [
                {"coeficientes": ["3", "1"], "signo": "=", "lado_derecho": "3"},
                {"coeficientes": ["4", "3"], "signo": ">=", "lado_derecho": "6"},
                {"coeficientes": ["1", "2"], "signo": "<=", "lado_derecho": "4"},
            ],
        }
    )

    forma = construir_forma_extendida(problema)

    assert forma.holguras == ("S1", "S2")
    assert forma.artificiales == ("A1", "A2")
    assert forma.base == ("A1", "A2", "S2")
    assert forma.matriz == (
        v(3, 1, 0, 0, 1, 0),
        v(4, 3, -1, 0, 0, 1),
        v(1, 2, 0, 1, 0, 0),
    )


def test_solo_menor_o_igual_no_agrega_artificiales() -> None:
    forma = construir_forma_extendida(caso_3())

    assert forma.artificiales == ()
    assert forma.base == forma.holguras


def test_rechaza_lado_derecho_negativo() -> None:
    problema = caso_3()
    problema.restricciones[2].lado_derecho = Fraction(-18)

    with pytest.raises(ValueError, match="R3 tiene lado derecho < 0"):
        construir_forma_extendida(problema)
