"""Punto de entrada de la API en Vercel.

Vercel ejecuta este archivo como una función Python y le entrega las peticiones que
empiezan por /api (ver los rewrites de vercel.json). La aplicación es exactamente la
misma que se usa en local y en Docker: `app.main:app`.

El paquete `app` se instala desde `backend/` con el requirements.txt de la raíz.
"""

from app.main import app

__all__ = ["app"]
