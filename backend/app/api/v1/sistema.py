from fastapi import APIRouter

from app.db.session import hay_base_de_datos
from app.schemas.sistema import EstadoServicio

router = APIRouter(tags=["sistema"])


@router.get("/health", summary="Estado del servicio")
def health() -> EstadoServicio:
    return EstadoServicio(base_de_datos=hay_base_de_datos())
