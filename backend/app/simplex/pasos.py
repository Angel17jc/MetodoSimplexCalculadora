"""Registro de cada operación del desarrollo. El explicador los convierte en texto y LaTeX.

Cada paso guarda cómo queda la tabla después de aplicarlo (`tabla`), así el frontend puede
saltar a cualquier paso sin recalcular. `iteracion` es 0 en la preparación de la tabla, 1, 2…
en cada iteración y None en el planteamiento y en el resultado.
"""

from dataclasses import dataclass, field
from fractions import Fraction
from typing import Literal

from app.schemas.problema import Problema, Restriccion
from app.schemas.solucion import Clasificacion, Estado
from app.simplex.comprobacion import ComprobacionZj
from app.simplex.operaciones import Operacion
from app.simplex.reglas import Entrada, Optimalidad, Razon, Salida
from app.simplex.tabla import NombreObjetivo, Tabla, etiqueta_fila


@dataclass(frozen=True, kw_only=True)
class PasoMotor:
    """`fase` es 1 o 2 en Dos Fases y None en el planteamiento y en el simplex normal."""

    iteracion: int | None = None
    tabla: Tabla | None = None
    fase: Literal[1, 2] | None = None


@dataclass(frozen=True, kw_only=True)
class PasoModeloOriginal(PasoMotor):
    problema: Problema


@dataclass(frozen=True, kw_only=True)
class PasoClasificacion(PasoMotor):
    clasificacion: Clasificacion
    invertidas: tuple[int, ...]


@dataclass(frozen=True, kw_only=True)
class PasoFormaExtendida(PasoMotor):
    """`holgura` es la S que se suma (≤) o se resta (≥); `artificial`, la A de ≥ y =."""

    fila: int
    restriccion: Restriccion
    holgura: str | None
    invertida: bool
    artificial: str | None = None


@dataclass(frozen=True, kw_only=True)
class PasoTablaInicial(PasoMotor):
    pass


@dataclass(frozen=True, kw_only=True)
class PasoFilaZInicial(PasoMotor):
    cj: tuple[Fraction, ...]


@dataclass(frozen=True, kw_only=True)
class PasoPruebaOptimalidad(PasoMotor):
    optimalidad: Optimalidad


@dataclass(frozen=True, kw_only=True)
class PasoVariableEntra(PasoMotor):
    entrada: Entrada


@dataclass(frozen=True, kw_only=True)
class PasoPruebaRazon(PasoMotor):
    columna: int
    razones: tuple[Razon, ...]


@dataclass(frozen=True, kw_only=True)
class PasoVariableSale(PasoMotor):
    """`sale` es la variable que deja la base; `tabla` todavía la muestra en su fila."""

    salida: Salida
    columna: int
    sale: str
    pivote: Fraction


@dataclass(frozen=True, kw_only=True)
class PasoOperacion(PasoMotor):
    """Operación de fila con los nombres que se escriben a mano: `R2' = −20·R3' + R2`."""

    operacion: Operacion
    nombre: str
    nombre_anterior: str
    nombre_pivote: str


@dataclass(frozen=True, kw_only=True)
class PasoFilaPivote(PasoOperacion):
    pass


@dataclass(frozen=True, kw_only=True)
class PasoOperacionFila(PasoOperacion):
    pass


@dataclass(frozen=True, kw_only=True)
class PasoOperacionFilaZ(PasoOperacion):
    pass


@dataclass(frozen=True, kw_only=True)
class PasoAnularBasica(PasoOperacion):
    """`Z' = (−v)·Ri + Z` para dejar 0 en la fila Z (o W) bajo la básica de la fila i."""


@dataclass(frozen=True, kw_only=True)
class PasoFilaSinCambio(PasoMotor):
    fila: int
    columna: int
    nombre: str


@dataclass(frozen=True, kw_only=True)
class PasoComprobacionZj(PasoMotor):
    comprobacion: ComprobacionZj


@dataclass(frozen=True, kw_only=True)
class PasoSolucionActual(PasoMotor):
    valores: dict[str, Fraction]
    valor_z: Fraction


@dataclass(frozen=True, kw_only=True)
class PasoLecturaResultado(PasoMotor):
    """`valores` tiene todas las columnas: las básicas con su b y las no básicas en 0."""

    valores: dict[str, Fraction]
    valor_z: Fraction


@dataclass(frozen=True, kw_only=True)
class PasoSacarArtificial(PasoMotor):
    """La artificial sigue básica con valor 0 al terminar la Fase 1: entra `entra` en su fila.

    `tabla` es la de antes del pivoteo; los pasos de Gauss-Jordan vienen después.
    """

    fila: int
    artificial: str
    columna: int
    pivote: Fraction


@dataclass(frozen=True, kw_only=True)
class PasoFilaRedundante(PasoMotor):
    """La artificial sigue básica con valor 0 y su fila solo tiene ceros fuera de las
    artificiales: la restricción es redundante y se elimina. `tabla` ya no tiene la fila.
    """

    fila: int
    nombre: str
    artificial: str


@dataclass(frozen=True, kw_only=True)
class PasoFinFase1(PasoMotor):
    """W = 0: hay solución factible. `tabla` ya no tiene las columnas `eliminadas`."""

    valor_w: Fraction
    eliminadas: tuple[str, ...]


@dataclass(frozen=True, kw_only=True)
class PasoInicioFase2(PasoMotor):
    """Cj originales del problema y Cb actualizado; la fila Z todavía está en 0."""

    cj: tuple[Fraction, ...]


@dataclass(frozen=True, kw_only=True)
class PasoCicloBland(PasoMotor):
    """La base de `tabla` ya apareció antes: desde aquí se usa la regla de Bland."""

    base: tuple[str, ...]


@dataclass(frozen=True, kw_only=True)
class PasoCasoEspecial(PasoMotor):
    """`columnas` son la que entra (no acotado) o las no básicas con 0 (óptimos múltiples)."""

    estado: Estado
    columnas: tuple[int, ...] = ()


@dataclass
class NombresFilas:
    """Cuenta las primas de cada fila: R2 → R2' → R2'' cada vez que la fila cambia.

    Cada fila conserva su nombre original aunque se elimine una fila de arriba.
    """

    num_filas: int
    nombre_objetivo: NombreObjetivo = "Z"
    etiquetas: list[str] = field(init=False)
    primas: list[int] = field(init=False)
    primas_z: int = field(default=0, init=False)

    def __post_init__(self) -> None:
        self.etiquetas = [etiqueta_fila(indice) for indice in range(self.num_filas)]
        self.primas = [0] * self.num_filas

    def fila(self, indice: int) -> str:
        return self.etiquetas[indice] + "'" * self.primas[indice]

    def eliminar_fila(self, indice: int) -> str:
        """Quita la fila y devuelve el nombre que tenía."""
        nombre = self.fila(indice)
        del self.etiquetas[indice]
        del self.primas[indice]
        self.num_filas -= 1
        return nombre

    def objetivo(self) -> str:
        return self.nombre_objetivo + "'" * self.primas_z

    def cambiar_fila(self, indice: int) -> tuple[str, str]:
        """Suma una prima a la fila y devuelve (nombre nuevo, nombre anterior)."""
        anterior = self.fila(indice)
        self.primas[indice] += 1
        return self.fila(indice), anterior

    def reiniciar_objetivo(self, nombre: NombreObjetivo) -> None:
        """Empieza otra fila objetivo sin primas (la Z de la Fase 2 después de W)."""
        self.nombre_objetivo = nombre
        self.primas_z = 0

    def cambiar_objetivo(self) -> tuple[str, str]:
        anterior = self.objetivo()
        self.primas_z += 1
        return self.objetivo(), anterior
