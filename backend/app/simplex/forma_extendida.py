"""Forma extendida: cada restricción recibe holgura, exceso o artificial y pasa a ser igualdad.

| Restricción | Se transforma en    |
|-------------|---------------------|
| `a·x ≤ b`   | `a·x + H = b`       |
| `a·x ≥ b`   | `a·x − H + A = b`   |
| `a·x = b`   | `a·x + A = b`       |
"""

from dataclasses import dataclass
from fractions import Fraction

from app.schemas.problema import Problema
from app.simplex.tabla import Vector, etiqueta_fila


@dataclass(frozen=True)
class Agregadas:
    """Variables que se agregaron a una fila.

    `holgura` es la H de la fila: se suma si la restricción es ≤ (holgura) y se resta si es ≥
    (exceso). `artificial` es la A de las restricciones ≥ y =.
    """

    holgura: str | None = None
    artificial: str | None = None

    @property
    def basica(self) -> str:
        """Variable que empieza en la base: la artificial si hay, si no la holgura."""
        basica = self.artificial or self.holgura
        if basica is None:
            raise ValueError("La fila no tiene variable para la base inicial")
        return basica


@dataclass(frozen=True)
class FormaExtendida:
    """Sistema de igualdades listo para armar la tabla inicial.

    Las columnas van en orden x1, x2…, H1, H2…, A1, A2…. `agregadas[i]` dice qué variables se
    agregaron en la fila i; la básica de cada fila tiene la columna de la identidad.
    """

    variables: tuple[str, ...]
    holguras: tuple[str, ...]
    artificiales: tuple[str, ...]
    agregadas: tuple[Agregadas, ...]
    matriz: tuple[Vector, ...]
    b: Vector

    @property
    def columnas(self) -> tuple[str, ...]:
        return (*self.variables, *self.holguras, *self.artificiales)

    @property
    def base(self) -> tuple[str, ...]:
        return tuple(agregadas.basica for agregadas in self.agregadas)


def construir_forma_extendida(problema: Problema) -> FormaExtendida:
    """Agrega H1, H2… y A1, A2… en el orden de las restricciones.

    Las H se numeran entre las restricciones ≤ y ≥, y las A entre las ≥ y =. El problema debe
    venir normalizado: todos los lados derechos ≥ 0.
    """
    agregadas: list[Agregadas] = []
    num_holguras = num_artificiales = 0
    for indice, restriccion in enumerate(problema.restricciones):
        if restriccion.lado_derecho < 0:
            fila = etiqueta_fila(indice)
            raise ValueError(f"{fila} tiene lado derecho < 0: normaliza el problema primero")
        holgura = artificial = None
        if restriccion.signo in ("<=", ">="):
            num_holguras += 1
            holgura = f"H{num_holguras}"
        if restriccion.signo in (">=", "="):
            num_artificiales += 1
            artificial = f"A{num_artificiales}"
        agregadas.append(Agregadas(holgura=holgura, artificial=artificial))

    variables = tuple(f"x{numero}" for numero in range(1, len(problema.coef_objetivo) + 1))
    holguras = tuple(f"H{numero}" for numero in range(1, num_holguras + 1))
    artificiales = tuple(f"A{numero}" for numero in range(1, num_artificiales + 1))
    agregadas_tupla = tuple(agregadas)

    def coeficiente(fila: int, columna: str) -> Fraction:
        """1 si la variable se sumó en la fila, −1 si es el exceso que se restó, 0 si no está."""
        restriccion = problema.restricciones[fila]
        if columna == agregadas_tupla[fila].holgura:
            return Fraction(-1 if restriccion.signo == ">=" else 1)
        return Fraction(1 if columna == agregadas_tupla[fila].artificial else 0)

    matriz = tuple(
        (
            *restriccion.coeficientes,
            *(coeficiente(fila, columna) for columna in (*holguras, *artificiales)),
        )
        for fila, restriccion in enumerate(problema.restricciones)
    )
    b = tuple(restriccion.lado_derecho for restriccion in problema.restricciones)
    return FormaExtendida(
        variables=variables,
        holguras=holguras,
        artificiales=artificiales,
        agregadas=agregadas_tupla,
        matriz=matriz,
        b=b,
    )
