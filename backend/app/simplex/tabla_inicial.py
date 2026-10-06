"""Primera tabla del simplex: Cj, Cb y base a partir de la forma extendida."""

from collections.abc import Sequence
from fractions import Fraction

from app.simplex.forma_extendida import FormaExtendida
from app.simplex.tabla import Tabla


def construir_tabla_inicial(forma: FormaExtendida, coef_objetivo: Sequence[Fraction]) -> Tabla:
    """Arma la tabla con la base de la forma extendida: la holgura o la artificial de cada fila.

    Cj es el coeficiente de cada columna en la función objetivo (0 en las holguras, excesos y
    artificiales) y Cb es el Cj de la variable básica de cada fila. La fila Z queda en 0: se
    escribe en el paso siguiente.
    """
    if len(coef_objetivo) != len(forma.variables):
        raise ValueError("Debe haber un coeficiente de la función objetivo por variable")

    columnas = forma.columnas
    cj = (*coef_objetivo, *(Fraction(0) for _ in columnas[len(forma.variables) :]))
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
    )


def calcular_fila_z_inicial(tabla: Tabla) -> Tabla:
    """Escribe la fila Z como `0 − Z`: cada Cj multiplicado por −1 y Z = 0.

    De `Z = 3x1 + 5x2` sale `Z − 3x1 − 5x2 = 0`, así que la fila es [−3, −5, 0, …]. Es igual
    a Zj − Cj porque todas las básicas iniciales tienen Cb = 0.
    """
    if any(cb != 0 for cb in tabla.cb):
        raise ValueError("Las variables básicas iniciales deben tener Cb = 0")
    return tabla.con_fila_z((*(-cj for cj in tabla.cj), Fraction(0)))
