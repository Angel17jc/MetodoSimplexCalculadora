from fractions import Fraction

import pytest

from app.simplex.fracciones import a_latex, a_texto


@pytest.mark.parametrize(
    ("valor", "esperado"),
    [
        (Fraction(25, 2), "25/2"),
        (Fraction(-3), "−3"),
        (Fraction(0), "0"),
        (Fraction(-1, 8), "−1/8"),
    ],
)
def test_a_texto(valor: Fraction, esperado: str) -> None:
    assert a_texto(valor) == esperado


@pytest.mark.parametrize(
    ("valor", "esperado"),
    [
        (Fraction(25, 2), r"\frac{25}{2}"),
        (Fraction(-1, 8), r"-\frac{1}{8}"),
        (Fraction(-3), "-3"),
        (Fraction(0), "0"),
    ],
)
def test_a_latex(valor: Fraction, esperado: str) -> None:
    assert a_latex(valor) == esperado
