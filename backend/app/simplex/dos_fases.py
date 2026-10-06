"""Simplex extendido (Dos Fases): la Fase 1 busca una base sin artificiales con Max W = −ΣA."""

from fractions import Fraction

from app.simplex.forma_extendida import FormaExtendida
from app.simplex.tabla import Tabla


def construir_tabla_fase_1(forma: FormaExtendida) -> Tabla:
    """Arma la tabla de la Fase 1 con `Max W = −A1 − A2 − …`.

    Cj es −1 en las artificiales y 0 en las demás columnas; Cb es el Cj de la básica de cada
    fila, así que vale −1 en las filas de las artificiales. La fila W queda en 0: se escribe
    en el paso siguiente.
    """
    if not forma.artificiales:
        raise ValueError("La Fase 1 solo se usa si hay variables artificiales")

    columnas = forma.columnas
    cj = tuple(Fraction(-1 if columna in forma.artificiales else 0) for columna in columnas)
    cb = tuple(cj[columnas.index(basica)] for basica in forma.base)
    return Tabla(
        columnas=columnas,
        cj=cj,
        base=forma.base,
        cb=cb,
        b=forma.b,
        matriz=forma.matriz,
        fila_z=tuple(Fraction(0) for _ in columnas),
        valor_z=Fraction(0),
        nombre_objetivo="W",
    )
