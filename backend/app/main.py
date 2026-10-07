from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1 import ejemplos, exportacion, problemas, resolver, sistema
from app.core.config import obtener_configuracion

configuracion = obtener_configuracion()

app = FastAPI(
    title="Simplex Paso a Paso",
    version="0.1.0",
    description="API del método simplex (normal y Dos Fases) que explica cada operación.",
    # Bajo /api/v1 para que la documentación también se vea detrás de Nginx y en Vercel,
    # que solo reenvían al backend lo que empieza por /api.
    docs_url="/api/v1/docs",
    openapi_url="/api/v1/openapi.json",
    redoc_url=None,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=configuracion.cors_origenes,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

app.include_router(sistema.router, prefix="/api/v1")
app.include_router(resolver.router, prefix="/api/v1")
app.include_router(exportacion.router, prefix="/api/v1")
app.include_router(problemas.router, prefix="/api/v1")
app.include_router(ejemplos.router, prefix="/api/v1")
