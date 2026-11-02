"""Guarda un problema con su desarrollo y lo vuelve a leer por su enlace."""

import json
import secrets

from pydantic import ValidationError
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models import ProblemaDB, RestriccionDB, SolucionDB
from app.schemas.problema import Problema, Restriccion
from app.schemas.solucion import RespuestaResolver

# Cambia cuando el motor cambia: permite volver a resolver lo guardado si hace falta.
VERSION_MOTOR = "0.1.0"
BYTES_DEL_SLUG = 8

# Un desarrollo de 6×6 puede pasar de 1 MB; guardarlo entero llena el gigabyte del plan gratuito
# en unos mil enlaces y deja a toda la clase sin «Compartir enlace». Pasado este tamaño se guarda
# solo la marca: el problema sí queda guardado y el desarrollo se vuelve a resolver al abrirlo,
# que cuesta milisegundos.
LIMITE_DESARROLLO_BYTES = 200_000
SIN_DESARROLLO = {"desarrollo_guardado": False}


def nuevo_slug() -> str:
    """Identificador corto para el enlace, por ejemplo «k7Qm2bXp1A»."""
    return secrets.token_urlsafe(BYTES_DEL_SLUG)


def guardar(
    sesion: Session, titulo: str, problema: Problema, solucion: RespuestaResolver
) -> ProblemaDB:
    """Crea el problema, sus restricciones y la solución en una sola transacción."""
    registro = ProblemaDB(
        titulo=titulo,
        objetivo=problema.objetivo,
        num_variables=len(problema.coef_objetivo),
        coef_objetivo=[str(coeficiente) for coeficiente in problema.coef_objetivo],
        slug_publico=nuevo_slug(),
        restricciones=[
            RestriccionDB(
                orden=orden,
                coeficientes=[str(coeficiente) for coeficiente in restriccion.coeficientes],
                signo=restriccion.signo,
                lado_derecho=str(restriccion.lado_derecho),
            )
            for orden, restriccion in enumerate(problema.restricciones, start=1)
        ],
        soluciones=[
            SolucionDB(
                estado=str(solucion.estado),
                clasificacion=solucion.clasificacion.tipo,
                valor_optimo=str(solucion.resultado.z) if solucion.resultado else None,
                num_pasos=len(solucion.pasos),
                resultado=_desarrollo_para_guardar(solucion),
                version_motor=VERSION_MOTOR,
            )
        ],
    )
    sesion.add(registro)
    sesion.commit()
    sesion.refresh(registro)
    return registro


def _desarrollo_para_guardar(solucion: RespuestaResolver) -> dict[str, object]:
    """El desarrollo completo, o solo la marca si ocupa demasiado."""
    desarrollo: dict[str, object] = solucion.model_dump(mode="json")
    if len(json.dumps(desarrollo)) > LIMITE_DESARROLLO_BYTES:
        return dict(SIN_DESARROLLO)
    return desarrollo


def obtener_por_slug(sesion: Session, slug: str) -> ProblemaDB | None:
    consulta = select(ProblemaDB).where(ProblemaDB.slug_publico == slug)
    return sesion.scalars(consulta).first()


def a_problema(registro: ProblemaDB) -> Problema:
    """Rehace el modelo que escribió el usuario a partir de las filas guardadas."""
    return Problema(
        objetivo=registro.objetivo,
        coef_objetivo=list(registro.coef_objetivo),
        restricciones=[
            Restriccion(
                coeficientes=list(restriccion.coeficientes),
                signo=restriccion.signo,
                lado_derecho=restriccion.lado_derecho,
            )
            for restriccion in registro.restricciones
        ],
    )


def tiene_solucion(registro: ProblemaDB) -> bool:
    """Si se guardó alguna solución para este problema."""
    return bool(registro.soluciones)


def ultima_solucion(registro: ProblemaDB) -> RespuestaResolver | None:
    """Desarrollo guardado más reciente, tal como lo devolvió /resolver.

    Devuelve `None` si no se guardó por tamaño, o si lo guardado ya no encaja con el esquema de
    hoy: en los dos casos quien llama lo vuelve a resolver desde el problema, en vez de dar 500.
    """
    if not registro.soluciones:
        return None
    reciente = max(registro.soluciones, key=lambda solucion: solucion.creado_en)
    try:
        return RespuestaResolver.model_validate(reciente.resultado)
    except ValidationError:
        return None
