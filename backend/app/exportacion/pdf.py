"""Genera el PDF con todo el desarrollo: el mismo contenido que la vista «Ver todo».

Las fuentes base del PDF (Helvetica) no traen algunos símbolos, así que se reemplazan
por su equivalente de teclado: ≤ → <=, − → -, Σ → Suma.
"""

from datetime import datetime
from io import BytesIO
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import Flowable, PageBreak, Paragraph, SimpleDocTemplate, Spacer
from reportlab.platypus.doctemplate import BaseDocTemplate

from app.schemas.archivo import ArchivoSimplex
from app.schemas.pasos import Paso, TipoPaso
from app.schemas.solucion import RespuestaResolver

SUSTITUCIONES = {
    "−": "-",
    "≤": "<=",
    "≥": ">=",
    "→": "->",
    "Σ": "Suma",
    "′": "'",
    "∞": "infinito",
}

NOMBRE_ESTADO = {
    "optimo": "Óptimo",
    "multiples_optimos": "Óptimos múltiples",
    "no_acotado": "No acotado",
    "infactible": "Infactible",
}
NOMBRE_METODO = {"normal": "Simplex normal", "extendido": "Simplex extendido (Dos Fases)"}

_base = getSampleStyleSheet()
ESTILO_TITULO = ParagraphStyle(
    "TituloSimplex", parent=_base["Title"], fontSize=18, spaceAfter=2 * mm, alignment=TA_LEFT
)
ESTILO_SUBTITULO = ParagraphStyle(
    "SubtituloSimplex", parent=_base["Heading2"], fontSize=12, spaceBefore=5 * mm, spaceAfter=2 * mm
)
ESTILO_TEXTO = ParagraphStyle("TextoSimplex", parent=_base["BodyText"], fontSize=9.5, leading=13)
ESTILO_SUAVE = ParagraphStyle(
    "SuaveSimplex", parent=ESTILO_TEXTO, textColor=colors.HexColor("#56655F")
)
ESTILO_MONO = ParagraphStyle(
    "MonoSimplex", parent=ESTILO_TEXTO, fontName="Courier", fontSize=9, leading=12
)


def texto_pdf(texto: str) -> str:
    """Cambia los símbolos que la fuente del PDF no tiene y escapa el XML de Paragraph."""
    for original, reemplazo in SUSTITUCIONES.items():
        texto = texto.replace(original, reemplazo)
    return escape(texto)


def _parrafo(texto: str, estilo: ParagraphStyle = ESTILO_TEXTO) -> Paragraph:
    return Paragraph(texto_pdf(texto).replace("\n", "<br/>"), estilo)


def _resumen(archivo: ArchivoSimplex, solucion: RespuestaResolver) -> list[Flowable]:
    """Título, fecha y en qué terminó el problema."""
    fecha = archivo.exportado_en or datetime.now()
    lineas = [
        f"Método: {NOMBRE_METODO[solucion.clasificacion.tipo]}",
        f"Estado: {NOMBRE_ESTADO[solucion.estado]}",
        f"Pasos del desarrollo: {len(solucion.pasos)}",
    ]
    if solucion.resultado is not None:
        variables = ", ".join(
            f"{nombre} = {valor}" for nombre, valor in solucion.resultado.variables.items()
        )
        lineas += [f"Solución: {variables}", f"Z = {solucion.resultado.z}"]
    return [
        Paragraph(texto_pdf(archivo.titulo), ESTILO_TITULO),
        _parrafo(f"Generado el {fecha:%d/%m/%Y a las %H:%M} · Simplex Paso a Paso", ESTILO_SUAVE),
        Spacer(1, 3 * mm),
        _parrafo("\n".join(lineas)),
    ]


def _modelo(solucion: RespuestaResolver) -> list[Flowable]:
    """Modelo original, el motivo del método y la forma extendida."""
    elementos: list[Flowable] = [Paragraph("Planteamiento", ESTILO_SUBTITULO)]
    for paso in solucion.pasos:
        if paso.tipo == TipoPaso.MODELO_ORIGINAL:
            elementos.append(_parrafo(paso.texto, ESTILO_MONO))
        elif paso.tipo == TipoPaso.CLASIFICACION:
            elementos += [Spacer(1, 2 * mm), _parrafo(f"{paso.titulo}: {paso.texto}")]
        elif paso.tipo == TipoPaso.FORMA_EXTENDIDA:
            elementos.append(_parrafo(f"{paso.titulo} — {paso.texto}"))
        else:
            break
    return elementos


def _pasos(solucion: RespuestaResolver) -> list[Flowable]:
    """Un bloque por cada operación del desarrollo."""
    elementos: list[Flowable] = []
    for paso in _pasos_del_desarrollo(solucion):
        elementos += [
            Paragraph(texto_pdf(_titulo_paso(paso)), ESTILO_SUBTITULO),
            _parrafo(paso.texto),
        ]
    return elementos


def _pasos_del_desarrollo(solucion: RespuestaResolver) -> list[Paso]:
    """Los pasos que van después del planteamiento."""
    del_planteamiento = {
        TipoPaso.MODELO_ORIGINAL,
        TipoPaso.CLASIFICACION,
        TipoPaso.FORMA_EXTENDIDA,
    }
    return [paso for paso in solucion.pasos if paso.tipo not in del_planteamiento]


def _titulo_paso(paso: Paso) -> str:
    """«Paso 12 · Fase 1 · Iteración 1 — Prueba de razón»."""
    partes = [f"Paso {paso.indice + 1}"]
    if paso.fase is not None:
        partes.append(f"Fase {paso.fase}")
    if paso.iteracion:
        partes.append(f"Iteración {paso.iteracion}")
    return f"{' · '.join(partes)} — {paso.titulo}"


def _pie_de_pagina(lienzo: Canvas, documento: BaseDocTemplate) -> None:
    """Número de página abajo a la derecha."""
    lienzo.saveState()
    lienzo.setFont("Helvetica", 8)
    lienzo.setFillColor(colors.HexColor("#56655F"))
    lienzo.drawRightString(documento.pagesize[0] - 15 * mm, 10 * mm, f"Página {documento.page}")
    lienzo.restoreState()


def construir_pdf(archivo: ArchivoSimplex) -> bytes:
    """Arma el PDF completo a partir de un archivo con su solución."""
    if archivo.solucion is None:
        raise ValueError("El archivo no trae la solución: resuelve el problema antes de exportar")

    memoria = BytesIO()
    documento = SimpleDocTemplate(
        memoria,
        pagesize=A4,
        title=archivo.titulo,
        author="Simplex Paso a Paso",
        subject="Método simplex paso a paso",
        leftMargin=15 * mm,
        rightMargin=15 * mm,
        topMargin=15 * mm,
        bottomMargin=18 * mm,
    )
    elementos: list[Flowable] = [
        *_resumen(archivo, archivo.solucion),
        *_modelo(archivo.solucion),
        PageBreak(),
        *_pasos(archivo.solucion),
    ]
    documento.build(elementos, onFirstPage=_pie_de_pagina, onLaterPages=_pie_de_pagina)
    return memoria.getvalue()
