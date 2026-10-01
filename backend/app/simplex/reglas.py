"""Reglas del simplex sobre la fila Z (Zj − Cj): cuándo termina, qué entra y qué sale."""

from dataclasses import dataclass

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
