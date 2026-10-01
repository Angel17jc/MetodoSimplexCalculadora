"""Operaciones de Gauss-Jordan con la notación del profesor: `(1/pivote)·Rp` y `(−v)·Rp' + Ri`."""

from dataclasses import dataclass
from fractions import Fraction

from app.simplex.tabla import Tabla, Vector


@dataclass(frozen=True)
class Operacion:
    """Una operación de fila, valor por valor. Cada vector termina con el lado derecho.

    `fila` es None cuando se opera la fila Z. `suma` es el término `factor·Rp'` que se suma a
    la fila; en la fila pivote no hay suma porque la fila solo se multiplica por `factor`.
    `tabla` es cómo queda la tabla después de aplicar la operación.
    """

    fila: int | None
    fila_pivote: int
    columna: int
    factor: Fraction
    antes: Vector
    suma: Vector | None
    despues: Vector
    tabla: Tabla


def aplicar_fila_pivote(tabla: Tabla, fila: int, columna: int) -> Operacion:
    """`Rp' = (1/pivote)·Rp`: deja 1 en el pivote y la variable que entra pasa a la base.

    La variable que entra ocupa la fila de la que sale (las filas no se reordenan) y su Cb
    pasa a ser su Cj.
    """
    pivote = tabla.matriz[fila][columna]
    if pivote <= 0:
        raise ValueError("El pivote debe ser mayor que 0")

    factor = 1 / pivote
    antes = tabla.fila_completa(fila)
    despues = tuple(factor * valor for valor in antes)
    nueva = tabla.con_fila(fila, despues).con_basica(fila, columna)
    return Operacion(
        fila=fila,
        fila_pivote=fila,
        columna=columna,
        factor=factor,
        antes=antes,
        suma=None,
        despues=despues,
        tabla=nueva,
    )
