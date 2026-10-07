from fastapi import APIRouter

from app.schemas.problema import Problema
from app.schemas.solucion import RespuestaResolver
from app.services.resolucion import resolver_problema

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
    return resolver_problema(problema)
