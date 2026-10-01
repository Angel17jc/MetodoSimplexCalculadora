from fastapi import APIRouter, HTTPException, status

from app.schemas.problema import Problema
from app.schemas.solucion import RespuestaResolver
from app.simplex.explicador import explicar
from app.simplex.simplex_normal import RequiereDosFasesError, resolver_simplex_normal

router = APIRouter(tags=["simplex"])


@router.post(
    "/resolver",
    summary="Resolver un problema paso a paso",
    description="Devuelve todas las operaciones del desarrollo y el resultado. No guarda nada.",
    responses={
        status.HTTP_501_NOT_IMPLEMENTED: {
            "description": "El problema necesita Dos Fases (restricciones ≥ o =): Sprint 2"
        }
    },
)
def resolver(problema: Problema) -> RespuestaResolver:
    try:
        desarrollo = resolver_simplex_normal(problema)
    except RequiereDosFasesError as error:
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail=f"{error}. El método de Dos Fases se implementa en el Sprint 2.",
        ) from error
    return explicar(desarrollo)
