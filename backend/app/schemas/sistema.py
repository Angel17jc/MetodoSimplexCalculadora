from typing import Literal

from pydantic import BaseModel, Field


class EstadoServicio(BaseModel):
    """Lo que responde /health."""

    estado: Literal["ok"] = "ok"
    base_de_datos: bool = Field(
        description="Hay DATABASE_URL configurada: se pueden guardar y compartir problemas"
    )
