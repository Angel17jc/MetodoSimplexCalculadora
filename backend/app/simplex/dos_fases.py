"""Simplex extendido (Dos Fases): la Fase 1 busca una base sin artificiales con Max W = −ΣA."""

from dataclasses import dataclass
from fractions import Fraction

from app.simplex.forma_extendida import FormaExtendida
from app.simplex.operaciones import Operacion, aplicar_operacion_fila_z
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


@dataclass(frozen=True)
class PreparacionObjetivo:
    """Fila W (o Z) escrita como `0 − W` y las operaciones que anulan sus columnas básicas.

    `inicial` es la tabla justo después de `0 − W`; `operaciones` deja 0 bajo cada básica,
    una por fila, de arriba hacia abajo.
    """

    inicial: Tabla
    operaciones: tuple[Operacion, ...]

    @property
    def tabla(self) -> Tabla:
        return self.operaciones[-1].tabla if self.operaciones else self.inicial


def escribir_objetivo_inicial(tabla: Tabla) -> Tabla:
    """`0 − W`: cada Cj multiplicado por −1 y el valor en 0.

    De `W = −A1 − A2` sale `W + A1 + A2 = 0`, así que la fila es [0, …, 1, 1 | 0].
    """
    return tabla.con_fila_z((*(-cj for cj in tabla.cj), Fraction(0)))


def anular_basicas(tabla: Tabla) -> tuple[Operacion, ...]:
    """Deja 0 en la fila W bajo cada variable básica con `W' = (−v)·Ri + W`.

    v es el valor de la fila W en la columna de la básica de la fila i; si ya es 0, esa fila
    no se usa. Cada básica tiene 1 en su fila, así que basta una operación por fila.
    """
    operaciones: list[Operacion] = []
    for fila, basica in enumerate(tabla.base):
        columna = tabla.columnas.index(basica)
        if tabla.fila_z[columna] == 0:
            continue
        operacion = aplicar_operacion_fila_z(tabla, fila, columna)
        operaciones.append(operacion)
        tabla = operacion.tabla
    return tuple(operaciones)


def preparar_fila_objetivo(tabla: Tabla) -> PreparacionObjetivo:
    """Escribe `0 − W` y anula las básicas: la fila queda igual a Zj − Cj calculado con Cb."""
    inicial = escribir_objetivo_inicial(tabla)
    return PreparacionObjetivo(inicial=inicial, operaciones=anular_basicas(inicial))
