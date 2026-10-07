"""Comprobación de la fila Z: lo que dio la operación de fila contra `Σ(Cb × columna) − Cj`."""

from dataclasses import dataclass
from fractions import Fraction

from app.simplex.tabla import Tabla, Vector


@dataclass(frozen=True)
class ComprobacionZj:
    """Zj de cada columna, Zj − Cj calculado con Cb y el valor de Z como Σ(Cb × b)."""

    zj: Vector
    zj_menos_cj: Vector
    valor_z: Fraction
    coincide: bool


def comprobar_zj(tabla: Tabla) -> ComprobacionZj:
    """Calcula Zj = Σ(Cb × columna) y Z = Σ(Cb × b), y los compara con la fila Z de la tabla."""
    zj = tuple(
        sum(
            (cb * valor for cb, valor in zip(tabla.cb, tabla.columna(columna), strict=True)),
            Fraction(0),
        )
        for columna in range(tabla.num_columnas)
    )
    zj_menos_cj = tuple(z - cj for z, cj in zip(zj, tabla.cj, strict=True))
    valor_z = sum((cb * b for cb, b in zip(tabla.cb, tabla.b, strict=True)), Fraction(0))
    coincide = zj_menos_cj == tabla.fila_z and valor_z == tabla.valor_z
    return ComprobacionZj(zj=zj, zj_menos_cj=zj_menos_cj, valor_z=valor_z, coincide=coincide)
