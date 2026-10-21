from fractions import Fraction
from typing import Any

import pytest
from pydantic import BaseModel, ValidationError

from app.schemas.fraccion import (
    MAX_CIFRAS,
    Fraccion,
    FraccionDeEntrada,
)


class Modelo(BaseModel):
    valor: Fraccion


@pytest.mark.parametrize(
    ("entrada", "esperado"),
    [
        ("3/4", Fraction(3, 4)),
        ("-2", Fraction(-2)),
        ("0.5", Fraction(1, 2)),
        ("0,5", Fraction(1, 2)),
        (" 12.5 ", Fraction(25, 2)),
        ("", Fraction(0)),
        (None, Fraction(0)),
        (7, Fraction(7)),
        (0.1, Fraction(1, 10)),
    ],
)
def test_convierte_entradas_validas(entrada: Any, esperado: Fraction) -> None:
    assert Modelo(valor=entrada).valor == esperado


@pytest.mark.parametrize("entrada", ["abc", "1/0", "3/", True, [1]])
def test_rechaza_entradas_invalidas(entrada: Any) -> None:
    with pytest.raises(ValidationError, match="fracción"):
        Modelo(valor=entrada)


def test_serializa_como_texto_en_json() -> None:
    assert Modelo(valor="0.5").model_dump(mode="json") == {"valor": "1/2"}


def test_conserva_fraccion_en_python() -> None:
    """Dentro de Python el valor sigue siendo una fracción exacta, no texto ni decimal.

    Se comprueba sobre el atributo y no sobre `model_dump()`: hasta pydantic 2.13 el volcado
    en modo python devolvía la `Fraction`, y desde 2.14 aplica también ahí el serializador
    marcado con `when_used="json"`. Lo que el motor necesita es el atributo.
    """
    valor = Modelo(valor="0.5").valor

    assert valor == Fraction(1, 2)
    assert isinstance(valor, Fraction)
    assert valor * 2 == 1


class ModeloDeEntrada(BaseModel):
    """Lo que escribe el usuario: igual que `Modelo`, pero con el límite de cifras."""

    valor: FraccionDeEntrada


@pytest.mark.parametrize(
    "texto",
    ["5", "999999999", "-999999999", "0.5", "0.123456789", "3/4", "123456789/987654321", ""],
)
def test_entrada_acepta_hasta_nueve_cifras(texto: str) -> None:
    assert isinstance(ModeloDeEntrada(valor=texto).valor, Fraction)


@pytest.mark.parametrize(
    "texto",
    ["1000000000", "-1000000000", "98765432109876543210", "1234567890/7", "7/1234567890"],
)
def test_entrada_rechaza_mas_de_nueve_cifras(texto: str) -> None:
    with pytest.raises(ValidationError, match=f"más de {MAX_CIFRAS} cifras"):
        ModeloDeEntrada(valor=texto)


def test_el_limite_tambien_vale_para_numeros_json() -> None:
    """Por la API puede llegar un número suelto, no solo texto."""
    assert ModeloDeEntrada(valor=999999999).valor == 999999999
    with pytest.raises(ValidationError, match="cifras"):
        ModeloDeEntrada(valor=1000000000)


def test_lo_que_sale_del_motor_no_tiene_limite() -> None:
    """Al pivotar, las fracciones crecen solas: cortarlas ahí sería un error de cálculo."""
    enorme = Fraction(864197522586419752308641975235, 7)

    assert Modelo(valor=enorme).valor == enorme
