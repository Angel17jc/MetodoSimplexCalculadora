from typing import Any

from fastapi import APIRouter, HTTPException, Response, status

from app.exportacion.archivo import construir_archivo, nombre_archivo
from app.schemas.archivo import ArchivoSimplex
from app.schemas.exportacion import PeticionExportar
from app.schemas.problema import Problema
from app.schemas.solucion import RespuestaResolver
from app.services.resolucion import resolver_problema

router = APIRouter(tags=["exportar e importar"])

PENDIENTE: dict[int | str, dict[str, Any]] = {
    status.HTTP_501_NOT_IMPLEMENTED: {"description": "Pendiente (Sprint 3)"}
}


@router.post(
    "/exportar/json",
    summary="Descargar el desarrollo como archivo .simplex.json",
    description=(
        "Resuelve el problema y devuelve el archivo con el modelo y todos los pasos. "
        "El mismo archivo se puede volver a cargar con /importar."
    ),
)
def exportar_json(peticion: PeticionExportar, respuesta: Response) -> ArchivoSimplex:
    archivo = construir_archivo(
        peticion.problema,
        resolver_problema(peticion.problema),
        titulo=peticion.titulo,
    )
    nombre = nombre_archivo(archivo.titulo)
    respuesta.headers["Content-Disposition"] = f'attachment; filename="{nombre}"'
    return archivo


@router.post(
    "/importar",
    summary="Importar un archivo .simplex.json",
    description=(
        "Valida el archivo y **vuelve a resolver** el problema que contiene: la solución "
        "guardada en el archivo no se usa, para que nadie pueda alterar el desarrollo."
    ),
)
def importar(archivo: ArchivoSimplex) -> RespuestaResolver:
    return resolver_problema(archivo.problema)


@router.post(
    "/exportar/pdf",
    summary="Exportar el desarrollo completo a PDF",
    response_class=Response,
    responses={
        status.HTTP_200_OK: {"content": {"application/pdf": {}}, "description": "Archivo PDF"},
        **PENDIENTE,
    },
)
def exportar_pdf(problema: Problema) -> Response:
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Exportar a PDF se implementa en el Sprint 3",
    )
