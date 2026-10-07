"""Lectura del resultado desde la tabla óptima, como se hace a mano."""

from fractions import Fraction

from app.schemas.solucion import ResultadoFinal
from app.simplex.tabla import Tabla


def es_artificial(columna: str) -> bool:
    return columna.startswith("A")


def leer_valores(tabla: Tabla) -> dict[str, Fraction]:
    """Cada básica toma el b de la fila donde tiene el 1 de la matriz identidad; las demás, 0.

    Las artificiales no se consideran en la respuesta.
    """
    basicas = dict(zip(tabla.base, tabla.b, strict=True))
    return {
        columna: basicas.get(columna, Fraction(0))
        for columna in tabla.columnas
        if not es_artificial(columna)
    }


def leer_resultado(tabla: Tabla) -> ResultadoFinal:
    """Separa las variables de decisión (x1, x2…) de las holguras y excesos (S1, S2…)."""
    valores = leer_valores(tabla)
    return ResultadoFinal(
        variables={nombre: valor for nombre, valor in valores.items() if nombre.startswith("x")},
        holguras={nombre: valor for nombre, valor in valores.items() if nombre.startswith("S")},
        z=tabla.valor_z,
    )
