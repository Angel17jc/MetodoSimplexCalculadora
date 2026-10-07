"""Resuelve un problema con el método que corresponda.

Lo usan `POST /resolver` y `POST /importar`, para que ambos sigan el mismo camino.
"""

from app.schemas.problema import Problema
from app.schemas.solucion import RespuestaResolver
from app.simplex.dos_fases import resolver_dos_fases
from app.simplex.explicador import explicar
from app.simplex.simplex_normal import RequiereDosFasesError, resolver_simplex_normal


def resolver_problema(problema: Problema) -> RespuestaResolver:
    """Simplex normal si todas las restricciones son ≤; Dos Fases si hay alguna ≥ o =."""
    try:
        desarrollo = resolver_simplex_normal(problema)
    except RequiereDosFasesError:
        desarrollo = resolver_dos_fases(problema)
    return explicar(desarrollo)
