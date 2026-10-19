"""Genera el PDF con todo el desarrollo: el mismo contenido que la vista «Ver todo».

Las fuentes base del PDF (Helvetica) no traen algunos símbolos, así que se reemplazan
por su equivalente de teclado: ≤ → <=, − → -, Σ → Suma.
"""

import re
from datetime import datetime
from fractions import Fraction
from io import BytesIO
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import (
    Flowable,
    KeepTogether,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)
from reportlab.platypus.doctemplate import BaseDocTemplate

from app.proyecto import ASIGNATURA, AUTORES, UNIVERSIDAD
from app.schemas.archivo import ArchivoSimplex
from app.schemas.pasos import Paso, TipoPaso
from app.schemas.solucion import RespuestaResolver
from app.schemas.tabla import TablaSimplex
from app.simplex.fracciones import a_texto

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

# Con más columnas que esto, la hoja va horizontal para que la tabla entre completa.
COLUMNAS_PARA_HORIZONTAL = 8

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


def sustituir_simbolos(texto: str) -> str:
    """Cambia los símbolos que la fuente del PDF no tiene: ≤ → <=, − → -, Σ → Suma."""
    for original, reemplazo in SUSTITUCIONES.items():
        texto = texto.replace(original, reemplazo)
    return texto


def texto_pdf(texto: str) -> str:
    """Texto listo para un Paragraph: sin símbolos raros y con el XML escapado."""
    return escape(sustituir_simbolos(texto))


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
    creditos = (
        f"{UNIVERSIDAD} · {ASIGNATURA}\n"
        f"Autores: {', '.join(AUTORES)}\n"
        f"Generado el {fecha:%d/%m/%Y a las %H:%M} · Simplex Paso a Paso"
    )
    return [
        Paragraph(texto_pdf(archivo.titulo), ESTILO_TITULO),
        _parrafo(creditos, ESTILO_SUAVE),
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


def _numero(valor: Fraction) -> str:
    """Fracción lista para el PDF: 25/2, -3, 0."""
    return texto_pdf(a_texto(valor))


def _filas_de_la_tabla(tabla: TablaSimplex) -> list[list[str]]:
    """Cj arriba, una fila por restricción y la fila Z abajo, como se escribe a mano."""
    encabezado_cj = ["", "Cj →", ""] + [_numero(valor) for valor in tabla.cj]
    encabezado = ["Base", "Cb", "b(X0)"] + [texto_pdf(nombre) for nombre in tabla.columnas]
    filas = [
        [texto_pdf(tabla.base[i]), _numero(tabla.cb[i]), _numero(tabla.b[i])]
        + [_numero(valor) for valor in fila]
        for i, fila in enumerate(tabla.matriz)
    ]
    fila_z = [f"{tabla.nombre_objetivo}j - Cj", "", _numero(tabla.valor_z)] + [
        _numero(valor) for valor in tabla.fila_z
    ]
    return [encabezado_cj, encabezado, *filas, fila_z]


def _resaltados(
    paso: Paso, tabla: TablaSimplex
) -> list[tuple[str, tuple[int, int], tuple[int, int]]]:
    """Traduce el resaltado del paso a coordenadas de la tabla del PDF.

    Las tres primeras columnas son Base, Cb y b, y las dos primeras filas son los encabezados.
    """
    ordenes: list[tuple[str, tuple[int, int], tuple[int, int]]] = []
    ultima_fila = len(tabla.base) + 2

    for nombre in paso.resaltar.columnas:
        columna = _indice_columna(tabla, nombre)
        if columna is not None:
            ordenes.append(("BACKGROUND", (columna, 1), (columna, ultima_fila)))
    for nombre in paso.resaltar.filas:
        fila = _indice_fila(tabla, nombre)
        if fila is not None:
            ordenes.append(("ROW", (0, fila), (-1, fila)))
    for nombre_fila, nombre_columna in paso.resaltar.celdas:
        fila = _indice_fila(tabla, nombre_fila)
        columna = _indice_columna(tabla, nombre_columna)
        if fila is not None and columna is not None:
            ordenes.append(("PIVOTE", (columna, fila), (columna, fila)))
    return ordenes


def _indice_columna(tabla: TablaSimplex, nombre: str) -> int | None:
    """Columna en el PDF; «b» es la tercera y las variables van después."""
    if nombre == "b":
        return 2
    if nombre in tabla.columnas:
        return tabla.columnas.index(nombre) + 3
    return None


def _indice_fila(tabla: TablaSimplex, nombre: str) -> int | None:
    """Fila en el PDF: las dos primeras son los encabezados."""
    if nombre in tabla.base:
        return tabla.base.index(nombre) + 2
    return None


def _tabla(paso: Paso) -> Table | None:
    """Tabla del paso, con la columna que entra, la fila que sale y el pivote marcados."""
    if paso.tabla is None:
        return None

    datos = _filas_de_la_tabla(paso.tabla)
    ultima_fila = len(paso.tabla.base) + 2
    estilo = [
        ("FONTNAME", (0, 0), (-1, 1), "Helvetica-Bold"),
        ("FONTNAME", (0, ultima_fila), (0, ultima_fila), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 7.5),
        ("ALIGN", (2, 0), (-1, -1), "RIGHT"),
        ("GRID", (0, 1), (-1, -1), 0.25, colors.HexColor("#D5DEDA")),
        ("LINEABOVE", (0, ultima_fila), (-1, ultima_fila), 0.8, colors.HexColor("#16201E")),
        ("LINEAFTER", (2, 1), (2, -1), 0.5, colors.HexColor("#56655F")),
        ("TOPPADDING", (0, 0), (-1, -1), 2),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
    ]
    for orden, inicio, fin in _resaltados(paso, paso.tabla):
        if orden == "BACKGROUND":
            estilo.append(("BACKGROUND", inicio, fin, colors.HexColor("#E0EEF1")))
        elif orden == "ROW":
            estilo.append(("BACKGROUND", inicio, fin, colors.HexColor("#FBF3D6")))
        else:
            estilo += [
                ("BACKGROUND", inicio, fin, colors.HexColor("#F7D56A")),
                ("BOX", inicio, fin, 1.2, colors.HexColor("#3A2C00")),
                ("FONTNAME", inicio, fin, "Helvetica-Bold"),
            ]

    tabla = Table(datos, hAlign="LEFT", repeatRows=2)
    tabla.setStyle(TableStyle(estilo))
    return tabla


def formula_legible(latex: str) -> str:
    """Pasa la fórmula de LaTeX a algo que se lea en el PDF: R_{2}' → R2', \\frac{1}{8} → 1/8."""
    texto = re.sub(r"\\frac\{([^{}]*)\}\{([^{}]*)\}", r"\1/\2", latex)
    texto = re.sub(r"\\text\{([^{}]*)\}", r"\1", texto)
    texto = texto.replace(r"\begin{aligned}", "").replace(r"\end{aligned}", "")
    texto = texto.replace(r"\\", "\n").replace("&", "")
    texto = texto.replace(r"\le", "<=").replace(r"\ge", ">=")
    texto = texto.replace(r"\,", " ").replace(r"\;", " ").replace(r"\cdot", "*")
    texto = re.sub(r"_\{([^{}]*)\}", r"\1", texto)
    texto = texto.replace("{", "").replace("}", "").replace("\\", "")
    return re.sub(r"[ \t]+", " ", texto).strip()


def _razones(paso: Paso) -> Table | None:
    """Prueba de razón: una línea por fila, con la menor marcada."""
    if not paso.razones:
        return None

    datos = [["Fila", "División", "Resultado", "Nota"]]
    for razon in paso.razones:
        datos.append(
            [
                texto_pdf(razon.fila),
                texto_pdf(razon.calculo or "—"),
                _numero(razon.resultado) if razon.resultado is not None else "—",
                texto_pdf(razon.motivo or ("menor razón" if razon.menor else "")),
            ]
        )
    estilo = [
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 7.5),
        ("GRID", (0, 0), (-1, -1), 0.25, colors.HexColor("#D5DEDA")),
        ("TOPPADDING", (0, 0), (-1, -1), 2),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
    ]
    for numero, razon in enumerate(paso.razones, start=1):
        if razon.menor:
            estilo += [
                ("BACKGROUND", (0, numero), (-1, numero), colors.HexColor("#FBF3D6")),
                ("FONTNAME", (0, numero), (-1, numero), "Helvetica-Bold"),
            ]
    tabla = Table(datos, hAlign="LEFT")
    tabla.setStyle(TableStyle(estilo))
    return tabla


def _operacion(paso: Paso) -> list[Flowable]:
    """La operación de fila, valor por valor: antes, lo que se suma y después."""
    if paso.operacion is None:
        return []

    lineas = [f"{paso.operacion.fila}:  {formula_legible(paso.operacion.latex)}"]
    etiquetas = (("antes   ", paso.operacion.antes), ("suma    ", paso.operacion.suma))
    for etiqueta, valores in etiquetas:
        if valores:
            lineas.append(f"{etiqueta}[ {'  '.join(_numero(valor) for valor in valores)} ]")
    despues = "  ".join(_numero(valor) for valor in paso.operacion.despues)
    lineas.append(f"después [ {despues} ]")
    return [_parrafo("\n".join(lineas), ESTILO_MONO)]


def _pasos(solucion: RespuestaResolver) -> list[Flowable]:
    """Un bloque por cada operación del desarrollo."""
    elementos: list[Flowable] = []
    for paso in _pasos_del_desarrollo(solucion):
        bloque: list[Flowable] = [
            Paragraph(texto_pdf(_titulo_paso(paso)), ESTILO_SUBTITULO),
            _parrafo(paso.texto),
        ]
        if paso.latex and paso.operacion is None:
            bloque.append(_parrafo(formula_legible(paso.latex), ESTILO_MONO))
        bloque += _operacion(paso)
        razones = _razones(paso)
        if razones is not None:
            bloque += [Spacer(1, 1.5 * mm), razones]
        tabla = _tabla(paso)
        if tabla is not None:
            bloque += [Spacer(1, 2 * mm), tabla]
        elementos.append(KeepTogether(bloque))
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


def tamano_de_pagina(solucion: RespuestaResolver) -> tuple[float, float]:
    """Hoja horizontal cuando la tabla más ancha pasa de 8 columnas; si no, vertical."""
    columnas = max(
        (len(paso.tabla.columnas) for paso in solucion.pasos if paso.tabla is not None),
        default=0,
    )
    # ReportLab no trae tipos: se anota el resultado para que mypy sepa qué devuelve.
    pagina: tuple[float, float] = landscape(A4) if columnas > COLUMNAS_PARA_HORIZONTAL else A4
    return pagina


def elementos_del_pdf(archivo: ArchivoSimplex) -> list[Flowable]:
    """Todo lo que lleva el PDF, en orden. Separado para poder revisarlo en las pruebas."""
    if archivo.solucion is None:
        raise ValueError("El archivo no trae la solución: resuelve el problema antes de exportar")

    return [
        *_resumen(archivo, archivo.solucion),
        *_modelo(archivo.solucion),
        PageBreak(),
        *_pasos(archivo.solucion),
    ]


def construir_pdf(archivo: ArchivoSimplex) -> bytes:
    """Arma el PDF completo a partir de un archivo con su solución."""
    elementos = elementos_del_pdf(archivo)
    if archivo.solucion is None:  # pragma: no cover - elementos_del_pdf ya avisó
        raise ValueError("El archivo no trae la solución")

    memoria = BytesIO()
    documento = SimpleDocTemplate(
        memoria,
        pagesize=tamano_de_pagina(archivo.solucion),
        title=archivo.titulo,
        author=", ".join(AUTORES),
        subject="Método simplex paso a paso",
        leftMargin=15 * mm,
        rightMargin=15 * mm,
        topMargin=15 * mm,
        bottomMargin=18 * mm,
    )
    documento.build(elementos, onFirstPage=_pie_de_pagina, onLaterPages=_pie_de_pagina)
    return memoria.getvalue()
