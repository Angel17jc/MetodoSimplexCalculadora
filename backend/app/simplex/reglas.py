"""Reglas del simplex sobre la fila Z (Zj − Cj): cuándo termina, qué entra y qué sale."""

from collections.abc import Sequence
from dataclasses import dataclass
from fractions import Fraction
from typing import Literal

from app.schemas.problema import Objetivo
from app.simplex.tabla import Tabla


@dataclass(frozen=True)
class Optimalidad:
    """Resultado de recorrer la fila Z.

    `candidatas` son las columnas que impiden terminar: negativas al maximizar, positivas al
    minimizar. Si no hay ninguna, la tabla es óptima.
    """

    objetivo: Objetivo
    candidatas: tuple[int, ...]

    @property
    def termina(self) -> bool:
        return not self.candidatas


def prueba_optimalidad(tabla: Tabla, objetivo: Objetivo) -> Optimalidad:
    """Max termina cuando toda la fila Z es ≥ 0; Min, cuando toda es ≤ 0."""
    candidatas = tuple(
        columna
        for columna, valor in enumerate(tabla.fila_z)
        if (valor < 0 if objetivo == "max" else valor > 0)
    )
    return Optimalidad(objetivo=objetivo, candidatas=candidatas)


@dataclass(frozen=True)
class Entrada:
    """Variable que entra a la base.

    `empatadas` son todas las columnas con el mismo valor, incluida la elegida; si hay más de
    una, se eligió la primera de izquierda a derecha. Con `bland` se eligió la primera columna
    que mejora el objetivo, aunque no sea la del valor más alejado de 0.
    """

    columna: int
    valor: Fraction
    empatadas: tuple[int, ...]
    bland: bool = False

    @property
    def hay_empate(self) -> bool:
        return len(self.empatadas) > 1


def elegir_variable_entra(tabla: Tabla, optimalidad: Optimalidad, bland: bool = False) -> Entrada:
    """Max: el menor negativo (el más alejado de 0). Min: el mayor positivo.

    Empate: la primera columna de izquierda a derecha. Con la regla de Bland entra la primera
    columna (menor índice) que mejora el objetivo.
    """
    if optimalidad.termina:
        raise ValueError("La tabla ya es óptima: no entra ninguna variable")
    if bland:
        columna = optimalidad.candidatas[0]
        return Entrada(
            columna=columna, valor=tabla.fila_z[columna], empatadas=(columna,), bland=True
        )

    valores = [tabla.fila_z[columna] for columna in optimalidad.candidatas]
    elegido = min(valores) if optimalidad.objetivo == "max" else max(valores)
    empatadas = tuple(
        columna for columna in optimalidad.candidatas if tabla.fila_z[columna] == elegido
    )
    return Entrada(columna=empatadas[0], valor=elegido, empatadas=empatadas)


MotivoExclusion = Literal["cero", "negativo"]


@dataclass(frozen=True)
class Razon:
    """Una fila de la prueba de razón: `b ÷ valor` de la columna que entra.

    Si el valor es 0 (daría infinito) o negativo, la fila no se considera y `resultado` es None.
    """

    fila: int
    b: Fraction
    valor: Fraction
    resultado: Fraction | None
    motivo: MotivoExclusion | None

    @property
    def participa(self) -> bool:
        return self.resultado is not None


@dataclass(frozen=True)
class Salida:
    """Variable que sale: la fila con la menor razón.

    `empatadas` son todas las filas con esa misma razón, incluida la elegida; si hay más de una,
    se eligió la primera de arriba hacia abajo, o con `bland` la fila cuya variable básica tiene
    el menor índice.
    """

    fila: int
    razon: Fraction
    empatadas: tuple[int, ...]
    bland: bool = False

    @property
    def hay_empate(self) -> bool:
        return len(self.empatadas) > 1


def prueba_razon(tabla: Tabla, columna: int) -> tuple[Razon, ...]:
    """Divide cada b entre el valor de la columna que entra; los 0 y los negativos no participan."""
    razones = []
    for fila, (b, valor) in enumerate(zip(tabla.b, tabla.columna(columna), strict=True)):
        if valor > 0:
            razones.append(Razon(fila=fila, b=b, valor=valor, resultado=b / valor, motivo=None))
        else:
            motivo: MotivoExclusion = "cero" if valor == 0 else "negativo"
            razones.append(Razon(fila=fila, b=b, valor=valor, resultado=None, motivo=motivo))
    return tuple(razones)


def es_no_acotado(razones: tuple[Razon, ...]) -> bool:
    """La columna que entra no tiene valores > 0: Z puede mejorar sin límite."""
    return not any(razon.participa for razon in razones)


def elegir_variable_sale(
    razones: tuple[Razon, ...], indices_base: Sequence[int] | None = None
) -> Salida:
    """La menor razón; en empate, la primera fila de arriba hacia abajo.

    Con la regla de Bland (`indices_base`: la columna de la básica de cada fila), en empate
    sale la variable básica de menor índice.
    """
    if es_no_acotado(razones):
        raise ValueError("Ninguna fila participa en la prueba de razón: el problema no es acotado")

    resultados = [razon.resultado for razon in razones if razon.resultado is not None]

    menor = min(resultados)
    empatadas = tuple(razon.fila for razon in razones if razon.resultado == menor)
    if indices_base is not None:
        fila = min(empatadas, key=lambda fila: indices_base[fila])
        return Salida(fila=fila, razon=menor, empatadas=empatadas, bland=True)
    return Salida(fila=empatadas[0], razon=menor, empatadas=empatadas)


def entrar_mueve_la_solucion(tabla: Tabla, columna: int) -> bool:
    """Si esa columna entrara a la base, ¿cambiaría la solución, o solo la base?

    Con la tabla degenerada (algún b en 0) la menor razón es 0: la variable entra valiendo 0, se
    obtiene **otra base del mismo punto** y la solución no se mueve. Si la columna no tiene ningún
    valor > 0, la variable crece sin límite sin cambiar Z: la cara óptima es infinita.
    """
    razones = prueba_razon(tabla, columna)
    if es_no_acotado(razones):
        return True
    return min(razon.resultado for razon in razones if razon.resultado is not None) > 0


def columnas_con_optimos_multiples(tabla: Tabla) -> tuple[int, ...]:
    """En la tabla óptima, las no básicas con 0 en la fila Z que dan **otra** solución.

    Tener 0 en la fila Z no basta: es la condición para que Z no cambie, no para que haya otra
    solución. Con una tabla degenerada entra valiendo 0 y el punto es el mismo, así que afirmarlo
    sería falso. Las artificiales no cuentan.
    """
    return tuple(
        columna
        for columna, (nombre, valor) in enumerate(zip(tabla.columnas, tabla.fila_z, strict=True))
        if valor == 0
        and nombre not in tabla.base
        and not nombre.startswith("A")
        and entrar_mueve_la_solucion(tabla, columna)
    )
