"""Primera tabla del simplex: Cj, Cb y base a partir de la forma extendida."""

from collections.abc import Sequence
from fractions import Fraction

from app.simplex.forma_extendida import FormaExtendida
from app.simplex.tabla import Tabla


def construir_tabla_inicial(forma: FormaExtendida, coef_objetivo: Sequence[Fraction]) -> Tabla:
    """Arma la tabla con las holguras como base inicial.

    Cj es el coeficiente de cada columna en la función objetivo (0 en las holguras) y Cb es el
    Cj de la variable básica de cada fila. La fila Z queda en 0: se escribe en el paso siguiente.
    """
    if len(coef_objetivo) != len(forma.variables):
        raise ValueError("Debe haber un coeficiente de la función objetivo por variable")

    columnas = forma.columnas
    cj = (*coef_objetivo, *(Fraction(0) for _ in forma.holguras))
    cb = tuple(cj[columnas.index(basica)] for basica in forma.holguras)
    return Tabla(
        columnas=columnas,
        cj=cj,
        base=forma.holguras,
        cb=cb,
        b=forma.b,
        matriz=forma.matriz,
        fila_z=tuple(Fraction(0) for _ in columnas),
        valor_z=Fraction(0),
    )
