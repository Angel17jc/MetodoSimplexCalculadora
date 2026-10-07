from fractions import Fraction

from app.simplex.resultado import leer_resultado, leer_valores
from app.simplex.tabla import Tabla


def v(*valores: int | str) -> tuple[Fraction, ...]:
    return tuple(Fraction(valor) for valor in valores)


def tabla_con_artificial() -> Tabla:
    return Tabla(
        columnas=("x1", "x2", "S1", "A1"),
        cj=v(10, 15, 0, 0),
        base=("x2", "A1"),
        cb=v(15, 0),
        b=v("25/2", 0),
        matriz=(v(0, 1, 0, 0), v(0, 0, 0, 1)),
        fila_z=v(0, 0, 0, 0),
        valor_z=Fraction(375, 2),
    )


def test_no_basicas_valen_cero_y_artificiales_no_se_reportan() -> None:
    assert leer_valores(tabla_con_artificial()) == {"x1": 0, "x2": Fraction(25, 2), "S1": 0}


def test_separa_variables_de_holguras() -> None:
    resultado = leer_resultado(tabla_con_artificial())

    assert resultado.variables == {"x1": 0, "x2": Fraction(25, 2)}
    assert resultado.holguras == {"S1": 0}
    assert resultado.z == Fraction(375, 2)
