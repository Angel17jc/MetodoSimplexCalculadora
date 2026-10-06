from fastapi import APIRouter

from app.schemas.problema import Problema
from app.schemas.solucion import RespuestaResolver
from app.simplex.dos_fases import resolver_dos_fases
from app.simplex.explicador import explicar
from app.simplex.simplex_normal import RequiereDosFasesError, resolver_simplex_normal

router = APIRouter(tags=["simplex"])


@router.post(
    "/resolver",
    summary="Resolver un problema paso a paso",
    description=(
        "Devuelve todas las operaciones del desarrollo y el resultado. Usa simplex normal si "
        "todas las restricciones son ≤ y Dos Fases si hay alguna ≥ o =. No guarda nada."
    ),
)
def resolver(problema: Problema) -> RespuestaResolver:
    try:
        desarrollo = resolver_simplex_normal(problema)
    except RequiereDosFasesError:
        desarrollo = resolver_dos_fases(problema)
    return explicar(desarrollo)
