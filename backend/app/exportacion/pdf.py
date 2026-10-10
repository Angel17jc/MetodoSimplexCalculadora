"""Genera el PDF con todo el desarrollo: el mismo contenido que la vista «Ver todo».

Las fuentes base del PDF (Helvetica) no traen algunos símbolos, así que se reemplazan
por su equivalente de teclado: ≤ → <=, − → -, Σ → Suma.
"""

import re
from datetime import datetime
from fractions import Fraction
from io import BytesIO
from pathlib import Path
from typing import Any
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

from app.proyecto import ASIGNATURA, AUTORES, FACULTAD, UNIVERSIDAD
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

LOGO_FACULTAD = Path(__file__).parent / "recursos" / "facivitec.png"

# Los dos colores del logo de la facultad.
AZUL = colors.HexColor("#28235B")
VERDE = colors.HexColor("#01953F")
GRIS = colors.HexColor("#56655F")

ALTO_ENCABEZADO = 12 * mm
MARGEN = 15 * mm

# Con más columnas que esto, la hoja va horizontal para que la tabla entre completa.
COLUMNAS_PARA_HORIZONTAL = 8

_base = getSampleStyleSheet()
ESTILO_TITULO = ParagraphStyle(
    "TituloSimplex",
    parent=_base["Title"],
    fontSize=20,
    spaceAfter=1 * mm,
    alignment=TA_LEFT,
    textColor=AZUL,
)
ESTILO_SUBTITULO = ParagraphStyle(
    "SubtituloSimplex",
    parent=_base["Heading2"],
    fontSize=12,
    spaceBefore=5 * mm,
    spaceAfter=2 * mm,
    textColor=AZUL,
)
ESTILO_TEXTO = ParagraphStyle("TextoSimplex", parent=_base["BodyText"], fontSize=9.5, leading=13)
ESTILO_SUAVE = ParagraphStyle(
    "SuaveSimplex", parent=ESTILO_TEXTO, textColor=colors.HexColor("#56655F")
)
ESTILO_MONO = ParagraphStyle(
    "MonoSimplex", parent=ESTILO_TEXTO, fontName="Courier", fontSize=9, leading=12
)
ESTILO_ETIQUETA = ParagraphStyle(
    "EtiquetaSimplex",
    parent=ESTILO_TEXTO,
    fontName="Helvetica-Bold",
    fontSize=7.5,
    leading=10,
    textColor=AZUL,
)
ESTILO_VALOR = ParagraphStyle("ValorSimplex", parent=ESTILO_TEXTO, fontSize=9.5, leading=12.5)
ESTILO_VALOR_FUERTE = ParagraphStyle(
    "ValorFuerteSimplex", parent=ESTILO_VALOR, fontName="Helvetica-Bold"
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


def _ficha(filas: list[tuple[str, str]]) -> Table:
    """Etiqueta y valor en dos columnas, sobre un fondo suave."""
    datos = [[texto_pdf(etiqueta), texto_pdf(valor)] for etiqueta, valor in filas]
    tabla = Table(datos, colWidths=[38 * mm, None], hAlign="LEFT")
    tabla.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#F4F6F8")),
                ("TEXTCOLOR", (0, 0), (0, -1), AZUL),
                ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 9.5),
                ("LEFTPADDING", (0, 0), (-1, -1), 5),
                ("RIGHTPADDING", (0, 0), (-1, -1), 5),
                ("TOPPADDING", (0, 0), (-1, -1), 3.5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 3.5),
                ("LINEBEFORE", (0, 0), (0, -1), 2, VERDE),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ]
        )
    )
    return tabla


def _cuadro_de_creditos(fecha: datetime) -> Table:
    """De quién es el trabajo, en un cuadro aparte para que se vea de un vistazo."""
    autores = "<br/>".join(texto_pdf(autor) for autor in AUTORES)
    filas: list[tuple[str, str, ParagraphStyle]] = [
        ("Universidad", texto_pdf(UNIVERSIDAD), ESTILO_VALOR),
        ("Facultad", texto_pdf(FACULTAD), ESTILO_VALOR),
        ("Asignatura", texto_pdf(ASIGNATURA), ESTILO_VALOR),
        ("Autores", autores, ESTILO_VALOR_FUERTE),
        ("Generado", f"{fecha:%d/%m/%Y a las %H:%M} · Simplex Paso a Paso", ESTILO_VALOR),
    ]
    datos = [
        [Paragraph(etiqueta.upper(), ESTILO_ETIQUETA), Paragraph(valor, estilo)]
        for etiqueta, valor, estilo in filas
    ]
    cuadro = Table(datos, colWidths=[30 * mm, None], hAlign="LEFT")
    cuadro.setStyle(
        TableStyle(
            [
                ("BOX", (0, 0), (-1, -1), 0.9, AZUL),
                ("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#F1F4F7")),
                ("LINEAFTER", (0, 0), (0, -1), 0.9, AZUL),
                ("INNERGRID", (0, 0), (-1, -1), 0.25, colors.HexColor("#D5DEDA")),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("LEFTPADDING", (0, 0), (-1, -1), 6),
                ("RIGHTPADDING", (0, 0), (-1, -1), 6),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ]
        )
    )
    return cuadro


def _resumen(archivo: ArchivoSimplex, solucion: RespuestaResolver) -> list[Flowable]:
    """Título, quién lo hizo y en qué terminó el problema."""
    fecha = archivo.exportado_en or datetime.now()
    filas = [
        ("Método", NOMBRE_METODO[solucion.clasificacion.tipo]),
        ("Estado", NOMBRE_ESTADO[solucion.estado]),
        ("Pasos", str(len(solucion.pasos))),
    ]
    if solucion.resultado is not None:
        variables = ", ".join(
            f"{nombre} = {valor}" for nombre, valor in solucion.resultado.variables.items()
        )
        filas += [("Solución", variables), ("Z", str(solucion.resultado.z))]
    return [
        Paragraph(texto_pdf(archivo.titulo), ESTILO_TITULO),
        Spacer(1, 3 * mm),
        _cuadro_de_creditos(fecha),
        Spacer(1, 5 * mm),
        Paragraph("Resultado", ESTILO_SUBTITULO),
        _ficha(filas),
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
    """Cj arriba, una fila por restricción y la fila Z abajo, como se escribe a mano.

    Las celdas se dibujan tal cual (no son Paragraph): solo se cambian los símbolos.
    """
    encabezado_cj = ["", sustituir_simbolos("Cj →"), ""] + [_numero(valor) for valor in tabla.cj]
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


def _dibujar_encabezado(lienzo: Canvas, ancho: float, alto: float, titulo: str) -> None:
    """Logo de la facultad arriba a la izquierda y el problema a la derecha, en cada hoja."""
    arriba = alto - MARGEN
    lienzo.drawImage(
        str(LOGO_FACULTAD),
        MARGEN,
        arriba - ALTO_ENCABEZADO,
        height=ALTO_ENCABEZADO,
        width=ALTO_ENCABEZADO * 712 / 160,
        mask="auto",
    )
    lienzo.setFont("Helvetica", 7.5)
    lienzo.setFillColor(GRIS)
    lienzo.drawRightString(ancho - MARGEN, arriba - 5 * mm, texto_pdf(titulo)[:70])

    # Línea con los colores del logo: azul casi toda y verde al final.
    y = arriba - ALTO_ENCABEZADO - 3 * mm
    corte = MARGEN + (ancho - 2 * MARGEN) * 0.72
    lienzo.setLineWidth(1.2)
    lienzo.setStrokeColor(AZUL)
    lienzo.line(MARGEN, y, corte, y)
    lienzo.setStrokeColor(VERDE)
    lienzo.line(corte, y, ancho - MARGEN, y)


def _dibujar_pie(lienzo: Canvas, ancho: float, pagina: int, total: int) -> None:
    """Los autores a la izquierda y «Página X de N» a la derecha."""
    y = 12 * mm
    lienzo.setLineWidth(0.5)
    lienzo.setStrokeColor(colors.HexColor("#D5DEDA"))
    lienzo.line(MARGEN, y + 4 * mm, ancho - MARGEN, y + 4 * mm)

    lienzo.setFont("Helvetica", 7)
    lienzo.setFillColor(GRIS)
    lienzo.drawString(MARGEN, y, texto_pdf(" · ".join(AUTORES)))
    lienzo.setFont("Helvetica-Bold", 7.5)
    lienzo.setFillColor(AZUL)
    lienzo.drawRightString(ancho - MARGEN, y, f"Página {pagina} de {total}")


def lienzo_numerado(titulo: str) -> type[Canvas]:
    """Lienzo que guarda las hojas para poder escribir «Página X de N» cuando ya sabe cuántas.

    ReportLab dibuja hoja por hoja y el total solo se conoce al final, así que cada hoja se
    guarda sin cerrar y se pintan todas juntas al guardar el documento.
    """

    # ReportLab no trae tipos: para mypy `Canvas` es Any y heredar de Any se marca.
    class LienzoNumerado(Canvas):  # type: ignore[misc]
        def __init__(self, *args: Any, **kwargs: Any) -> None:
            super().__init__(*args, **kwargs)
            self._hojas: list[dict[str, Any]] = []

        def showPage(self) -> None:  # noqa: N802 - lo nombra ReportLab
            self._hojas.append(dict(self.__dict__))
            self._startPage()

        def save(self) -> None:
            total = len(self._hojas)
            for numero, hoja in enumerate(self._hojas, start=1):
                self.__dict__.update(hoja)
                ancho, alto = self._pagesize
                self.saveState()
                _dibujar_encabezado(self, ancho, alto, titulo)
                _dibujar_pie(self, ancho, numero, total)
                self.restoreState()
                super().showPage()
            super().save()

    return LienzoNumerado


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
        leftMargin=MARGEN,
        rightMargin=MARGEN,
        # Arriba cabe el encabezado con el logo; abajo, los autores y el número de página.
        topMargin=MARGEN + ALTO_ENCABEZADO + 7 * mm,
        bottomMargin=20 * mm,
    )
    documento.build(elementos, canvasmaker=lienzo_numerado(archivo.titulo))
    return memoria.getvalue()
