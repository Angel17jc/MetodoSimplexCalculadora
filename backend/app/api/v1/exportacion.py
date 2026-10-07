from fastapi import APIRouter, Response, status

from app.exportacion.archivo import EXTENSION, construir_archivo, nombre_archivo
from app.exportacion.pdf import construir_pdf
from app.schemas.archivo import ArchivoSimplex
from app.schemas.exportacion import PeticionExportar
from app.schemas.solucion import RespuestaResolver
from app.services.resolucion import resolver_problema

router = APIRouter(tags=["exportar e importar"])


def _adjunto(nombre: str) -> dict[str, str]:
    return {"Content-Disposition": f'attachment; filename="{nombre}"'}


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
    respuesta.headers.update(_adjunto(nombre_archivo(archivo.titulo)))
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
    description=(
        "Devuelve un PDF con el planteamiento, cada tabla con su pivote marcado y todas "
        "las operaciones, igual que la vista «Ver todo»."
    ),
    response_class=Response,
    responses={
        status.HTTP_200_OK: {"content": {"application/pdf": {}}, "description": "Archivo PDF"}
    },
)
def exportar_pdf(peticion: PeticionExportar) -> Response:
    archivo = construir_archivo(
        peticion.problema,
        resolver_problema(peticion.problema),
        titulo=peticion.titulo,
    )
    nombre = f"{nombre_archivo(archivo.titulo).removesuffix(EXTENSION)}.pdf"
    return Response(
        content=construir_pdf(archivo),
        media_type="application/pdf",
        headers=_adjunto(nombre),
    )
