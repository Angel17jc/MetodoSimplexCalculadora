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
    pasa a ser su Cj. El pivote puede ser negativo solo si b = 0 (al sacar una artificial
    básica con valor 0): así ningún lado derecho queda negativo.
    """
    pivote = tabla.matriz[fila][columna]
    if pivote == 0 or (pivote < 0 and tabla.b[fila] != 0):
        raise ValueError("El pivote debe ser mayor que 0 (negativo solo si b = 0)")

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


def sumar_multiplo(fila: Vector, factor: Fraction, fila_pivote: Vector) -> tuple[Vector, Vector]:
    """Devuelve el término `factor·Rp'` y la fila resultante `factor·Rp' + fila`."""
    suma = tuple(factor * valor for valor in fila_pivote)
    return suma, tuple(actual + extra for actual, extra in zip(fila, suma, strict=True))


def aplicar_operacion_fila(tabla: Tabla, fila: int, fila_pivote: int, columna: int) -> Operacion:
    """`Ri' = (−v)·Rp' + Ri`, donde v es el valor de la fila en la columna pivote.

    Deja 0 en la columna pivote. La fila pivote ya debe tener 1 en el pivote.
    """
    if fila == fila_pivote:
        raise ValueError("La fila pivote se opera con aplicar_fila_pivote")
    if tabla.matriz[fila_pivote][columna] != 1:
        raise ValueError("Primero hay que dejar 1 en el pivote")
    valor = tabla.matriz[fila][columna]
    if valor == 0:
        raise ValueError("La fila ya tiene 0 en la columna pivote: no cambia")

    factor = -valor
    antes = tabla.fila_completa(fila)
    suma, despues = sumar_multiplo(antes, factor, tabla.fila_completa(fila_pivote))
    return Operacion(
        fila=fila,
        fila_pivote=fila_pivote,
        columna=columna,
        factor=factor,
        antes=antes,
        suma=suma,
        despues=despues,
        tabla=tabla.con_fila(fila, despues),
    )


def aplicar_operacion_fila_z(tabla: Tabla, fila_pivote: int, columna: int) -> Operacion:
    """`Z' = (−v)·Rp' + Z`: deja 0 en la fila Z bajo la variable que entra.

    El último valor es Z (o W): también se actualiza con la misma operación.
    """
    if tabla.matriz[fila_pivote][columna] != 1:
        raise ValueError("Primero hay que dejar 1 en el pivote")

    factor = -tabla.fila_z[columna]
    antes = tabla.fila_z_completa()
    suma, despues = sumar_multiplo(antes, factor, tabla.fila_completa(fila_pivote))
    return Operacion(
        fila=None,
        fila_pivote=fila_pivote,
        columna=columna,
        factor=factor,
        antes=antes,
        suma=suma,
        despues=despues,
        tabla=tabla.con_fila_z(despues),
    )
