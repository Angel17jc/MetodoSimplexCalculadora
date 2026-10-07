from pydantic import BaseModel, Field

from app.schemas.problema import Problema


class PeticionExportar(BaseModel):
    """Lo que manda el frontend para descargar el desarrollo de un problema."""

    problema: Problema
    titulo: str | None = Field(
        default=None,
        max_length=120,
        description="Si no se envía, se arma con la función objetivo: «Max 10x1 + 15x2»",
        examples=["Tarea 3 - ejercicio 2"],
    )
