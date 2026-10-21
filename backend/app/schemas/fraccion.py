import re
from fractions import Fraction
from typing import Annotated, Any

from pydantic import PlainSerializer, PlainValidator, WithJsonSchema

MENSAJE_INVALIDO = "Escribe un número, un decimal (0.5) o una fracción (3/4)"

# Cuántas cifras seguidas se admiten en lo que escribe el usuario. Es un límite de presentación,
# no del cálculo: el motor trabaja con fracciones exactas y aguantaría cualquier tamaño, pero con
# más cifras la tabla no entra en la hoja del PDF y la vista de decimales empieza a redondear.
# El frontend tiene el mismo límite en `features/modelo/fraccion.ts`.
MAX_CIFRAS = 9
MAXIMO = 10**MAX_CIFRAS - 1
MENSAJE_DEMASIADO_LARGO = (
    f"No uses más de {MAX_CIFRAS} cifras en un número (hasta {MAXIMO:,})".replace(",", " ")
)

# El mismo formato que acepta la pantalla (frontend/src/features/modelo/fraccion.ts): entero,
# decimal o fracción a/b. `Fraction()` por su cuenta aceptaría además cosas como «1e5» o «1_0».
FORMATO = re.compile(r"^[+-]?(\d+(\.\d*)?|\.\d+|\d+/\d+)$")


def convertir_a_fraccion(valor: Any) -> Fraction:
    """Convierte la entrada del usuario en una fracción exacta.

    Acepta enteros, decimales con punto o coma, fracciones como texto y campos vacíos (= 0).
    """
    if valor is None:
        return Fraction(0)
    if isinstance(valor, bool):
        raise ValueError(MENSAJE_INVALIDO)
    if isinstance(valor, Fraction):
        return valor
    if isinstance(valor, int):
        return Fraction(valor)
    if isinstance(valor, float):
        # str() evita arrastrar el error binario: 0.1 -> "0.1" -> 1/10
        return Fraction(str(valor))
    if isinstance(valor, str):
        texto = valor.strip().replace(",", ".")
        if texto == "":
            return Fraction(0)
        if FORMATO.match(texto) is None:
            raise ValueError(MENSAJE_INVALIDO)
        try:
            return Fraction(texto)
        except (ValueError, ZeroDivisionError) as error:
            raise ValueError(MENSAJE_INVALIDO) from error
    raise ValueError(MENSAJE_INVALIDO)


def comprobar_cifras(texto: str) -> None:
    """Revisa cada grupo de cifras del número escrito: «12.34» → 12 y 34; «3/4» → 3 y 4."""
    if any(len(grupo) > MAX_CIFRAS for grupo in re.findall(r"\d+", texto)):
        raise ValueError(MENSAJE_DEMASIADO_LARGO)


def convertir_entrada(valor: Any) -> Fraction:
    """Como `convertir_a_fraccion`, pero además con el límite de cifras.

    Solo se usa en el problema que llega del usuario (`schemas/problema.py`). Los números que
    salen del motor —las tablas, las operaciones, el resultado— no pasan por aquí: ahí las
    fracciones crecen solas al pivotar y sería un error cortarlas.
    """
    fraccion = convertir_a_fraccion(valor)
    comprobar_cifras(valor if isinstance(valor, str) else formatear_fraccion(fraccion))
    return fraccion


def formatear_fraccion(valor: Fraction) -> str:
    return str(valor)


Fraccion = Annotated[
    Fraction,
    PlainValidator(convertir_a_fraccion),
    PlainSerializer(formatear_fraccion, return_type=str, when_used="json"),
    WithJsonSchema(
        {
            "type": "string",
            "description": "Número exacto: entero, decimal o fracción. Vacío equivale a 0.",
            "examples": ["3/4", "-2", "0.5"],
        }
    ),
]

#: Lo mismo, pero para lo que escribe el usuario: hasta 9 cifras por número.
FraccionDeEntrada = Annotated[
    Fraction,
    PlainValidator(convertir_entrada),
    PlainSerializer(formatear_fraccion, return_type=str, when_used="json"),
    WithJsonSchema(
        {
            "type": "string",
            "description": (
                f"Número exacto: entero, decimal o fracción, de hasta {MAX_CIFRAS} cifras. "
                "Vacío equivale a 0."
            ),
            "examples": ["3/4", "-2", "0.5"],
        }
    ),
]
