"""Formato de fracciones para mostrar. El cálculo siempre usa Fraction exacta."""

from fractions import Fraction

MENOS = "−"


def a_texto(valor: Fraction) -> str:
    """Fracción para leer en pantalla: 25/2, −3, 0. Usa el signo menos tipográfico (−)."""
    return str(valor).replace("-", MENOS)


def a_latex(valor: Fraction) -> str:
    r"""Fracción en LaTeX: \frac{25}{2}, -\frac{1}{8}, -3."""
    if valor.denominator == 1:
        return str(valor.numerator)
    signo = "-" if valor < 0 else ""
    return f"{signo}\\frac{{{abs(valor.numerator)}}}{{{valor.denominator}}}"
