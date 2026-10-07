"""Arma el archivo .simplex.json que el usuario descarga y vuelve a importar."""

import re
import unicodedata
from datetime import UTC, datetime
from fractions import Fraction

from app.schemas.archivo import ArchivoSimplex
from app.schemas.problema import Problema
from app.schemas.solucion import RespuestaResolver
from app.simplex.fracciones import a_texto

EXTENSION = ".simplex.json"
TITULO_MAXIMO = 120
NOMBRE_POR_DEFECTO = "problema"
OBJETIVO = {"max": "Max", "min": "Min"}


# (coeficiente negativo, es el primer término) → qué va antes del número
SIGNO = {(True, True): "− ", (True, False): " − ", (False, True): "", (False, False): " + "}


def _termino(coeficiente: Fraction, numero: int, primero: bool) -> str:
    """Un sumando de la función objetivo: «10x1», «+ 15x2», «− 3x2»."""
    signo = SIGNO[(coeficiente < 0, primero)]
    valor = abs(coeficiente)
    texto = "" if valor == 1 else a_texto(valor)
    return f"{signo}{texto}x{numero}"


def titulo_por_defecto(problema: Problema) -> str:
    """Título a partir de la función objetivo: «Max 10x1 + 15x2»."""
    partes: list[str] = []
    for numero, coeficiente in enumerate(problema.coef_objetivo, start=1):
        if coeficiente != 0:
            partes.append(_termino(coeficiente, numero, primero=not partes))
    return f"{OBJETIVO[problema.objetivo]} {''.join(partes) or '0'}"[:TITULO_MAXIMO]


def nombre_archivo(titulo: str) -> str:
    """Nombre para descargar: «Max 10x1 + 15x2» → «max-10x1-15x2.simplex.json»."""
    sin_tildes = unicodedata.normalize("NFKD", titulo).encode("ascii", "ignore").decode()
    guiones = re.sub(r"[^a-z0-9]+", "-", sin_tildes.lower()).strip("-")
    return f"{guiones or NOMBRE_POR_DEFECTO}{EXTENSION}"


def construir_archivo(
    problema: Problema,
    solucion: RespuestaResolver,
    titulo: str | None = None,
    descripcion: str | None = None,
) -> ArchivoSimplex:
    """Problema y desarrollo completo, listos para guardar en un archivo."""
    return ArchivoSimplex(
        titulo=(titulo or titulo_por_defecto(problema))[:TITULO_MAXIMO],
        descripcion=descripcion,
        exportado_en=datetime.now(UTC),
        problema=problema,
        solucion=solucion,
    )
