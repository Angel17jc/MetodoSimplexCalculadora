"""Reglas del simplex sobre la fila Z (Zj − Cj): cuándo termina, qué entra y qué sale."""

from dataclasses import dataclass
from fractions import Fraction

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
    una, se eligió la primera de izquierda a derecha.
    """

    columna: int
    valor: Fraction
    empatadas: tuple[int, ...]

    @property
    def hay_empate(self) -> bool:
        return len(self.empatadas) > 1


def elegir_variable_entra(tabla: Tabla, optimalidad: Optimalidad) -> Entrada:
    """Max: el menor negativo (el más alejado de 0). Min: el mayor positivo.

    Empate: la primera columna de izquierda a derecha.
    """
    if optimalidad.termina:
        raise ValueError("La tabla ya es óptima: no entra ninguna variable")

    valores = [tabla.fila_z[columna] for columna in optimalidad.candidatas]
    elegido = min(valores) if optimalidad.objetivo == "max" else max(valores)
    empatadas = tuple(
        columna for columna in optimalidad.candidatas if tabla.fila_z[columna] == elegido
    )
    return Entrada(columna=empatadas[0], valor=elegido, empatadas=empatadas)
