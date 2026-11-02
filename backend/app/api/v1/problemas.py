from typing import Annotated, Any

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import obtener_sesion
from app.repositories import problemas as repositorio
from app.schemas.guardado import GuardarProblema, ProblemaGuardado
from app.services.resolucion import resolver_problema

router = APIRouter(prefix="/problemas", tags=["problemas guardados"])

SinBaseDeDatos: dict[int | str, dict[str, Any]] = {
    status.HTTP_503_SERVICE_UNAVAILABLE: {"description": "No hay base de datos configurada"}
}

Sesion = Annotated[Session, Depends(obtener_sesion)]


@router.post(
    "",
    summary="Guardar un problema y obtener su enlace",
    description="Resuelve el problema, lo guarda y devuelve el slug para compartirlo.",
    status_code=status.HTTP_201_CREATED,
    responses=SinBaseDeDatos,
)
def guardar_problema(datos: GuardarProblema, sesion: Sesion) -> ProblemaGuardado:
    solucion = resolver_problema(datos.problema)
    registro = repositorio.guardar(sesion, datos.titulo, datos.problema, solucion)
    return ProblemaGuardado(
        slug=registro.slug_publico,
        titulo=registro.titulo,
        creado_en=registro.creado_en,
        problema=datos.problema,
        solucion=solucion,
    )


@router.get(
    "/{slug}",
    summary="Abrir un problema guardado",
    responses={
        status.HTTP_404_NOT_FOUND: {"description": "No existe un problema con ese enlace"},
        **SinBaseDeDatos,
    },
)
def obtener_problema(slug: str, sesion: Sesion) -> ProblemaGuardado:
    registro = repositorio.obtener_por_slug(sesion, slug)
    if registro is None or not repositorio.tiene_solucion(registro):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No encontramos ese problema: revisa el enlace",
        )
    problema = repositorio.a_problema(registro)
    # Los desarrollos grandes no se guardan enteros: se rehacen aquí, que cuesta milisegundos.
    solucion = repositorio.ultima_solucion(registro) or resolver_problema(problema)
    return ProblemaGuardado(
        slug=registro.slug_publico,
        titulo=registro.titulo,
        creado_en=registro.creado_en,
        problema=problema,
        solucion=solucion,
    )
