import base64
import re
import zlib

import pytest
from reportlab.lib.pagesizes import A4, landscape
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import KeepTogether, Paragraph, Table

from app.exportacion.archivo import construir_archivo
from app.exportacion.pdf import (
    LOGO_FACULTAD,
    _dibujar_encabezado,
    _dibujar_pie,
    construir_pdf,
    elementos_del_pdf,
    formula_legible,
    lienzo_numerado,
    sustituir_simbolos,
    tamano_de_pagina,
    texto_pdf,
)
from app.proyecto import ASIGNATURA, AUTORES, FACULTAD, UNIVERSIDAD
from app.schemas.archivo import ArchivoSimplex
from app.schemas.pasos import TipoPaso
from app.schemas.problema import Problema
from app.services.resolucion import resolver_problema

PROFESOR = Problema.model_validate(
    {
        "objetivo": "max",
        "coef_objetivo": ["10", "15"],
        "restricciones": [
            {"coeficientes": ["1", ""], "signo": "<=", "lado_derecho": "400"},
            {"coeficientes": ["15", "20"], "signo": ">=", "lado_derecho": "500"},
            {"coeficientes": ["", "8"], "signo": "=", "lado_derecho": "100"},
        ],
    }
)


def archivo_de(problema: Problema) -> ArchivoSimplex:
    return construir_archivo(problema, resolver_problema(problema))


def textos(elementos: list[object]) -> list[str]:
    """El texto de cada párrafo, abriendo los bloques que se mantienen juntos."""
    encontrados: list[str] = []
    for elemento in elementos:
        if isinstance(elemento, KeepTogether):
            encontrados += textos(list(elemento._content))
        elif isinstance(elemento, Paragraph):
            encontrados.append(elemento.getPlainText())
    return encontrados


def _texto_de_cada_hoja(pdf: bytes) -> list[str]:
    """El texto de cada hoja del PDF ya armado. ReportLab comprime con ASCII85 y Flate."""
    hojas: list[str] = []
    for crudo in re.findall(rb"stream\r?\n(.*?)endstream", pdf, re.S):
        cuerpo = crudo.strip(b"\r\n").removesuffix(b"~>")
        try:
            contenido = zlib.decompress(base64.a85decode(cuerpo, ignorechars=b" \n\r\t"))
        except Exception:  # noqa: BLE001 - las imágenes no son texto
            continue
        trozos = re.findall(rb"\(((?:[^()\\]|\\.)*)\)", contenido)
        # « Tf» elige la fuente: lo tienen las hojas, no los datos de la imagen del logo.
        if trozos and b" Tf" in contenido:
            hojas.append(" ".join(t.decode("latin-1") for t in trozos))
    return hojas


def contenido_de(archivo: ArchivoSimplex) -> str:
    """Todo el texto del PDF con los espacios normalizados (Paragraph los colapsa)."""
    return re.sub(r"[ \t]+", " ", "\n".join(textos(elementos_del_pdf(archivo))))


def test_el_pdf_es_un_pdf() -> None:
    pdf = construir_pdf(archivo_de(PROFESOR))

    assert pdf.startswith(b"%PDF")
    assert len(pdf) > 10_000


def filas_del_cuadro(elementos: list[object], etiqueta: str) -> dict[str, str]:
    """Las filas del cuadro de la primera página que tenga esa etiqueta, como etiqueta → valor."""
    for elemento in elementos:
        if not isinstance(elemento, Table):
            continue
        filas = {
            texto_de_celda(fila[0]): texto_de_celda(fila[1])
            for fila in elemento._cellvalues
            if len(fila) == 2
        }
        if etiqueta in filas:
            return filas
    raise AssertionError(f"no hay ningún cuadro con la fila «{etiqueta}»")


def texto_de_celda(celda: object) -> str:
    """El texto de una celda, sea texto suelto o un Paragraph."""
    if isinstance(celda, Paragraph):
        return re.sub(r"\s+", " ", celda.getPlainText()).strip()
    return str(celda)


def test_el_pdf_trae_el_encabezado_con_el_resultado() -> None:
    archivo = archivo_de(PROFESOR)
    elementos = elementos_del_pdf(archivo)

    assert archivo.titulo in contenido_de(archivo)

    filas = filas_del_cuadro(elementos, "Método")

    assert filas["Método"] == "Simplex extendido (Dos Fases)"
    assert filas["Estado"] == "Óptimo"
    assert filas["Solución"] == "x1 = 400, x2 = 25/2"
    assert filas["Z"] == "8375/2"


def test_el_pdf_lleva_la_universidad_y_los_autores_en_un_cuadro() -> None:
    elementos = elementos_del_pdf(archivo_de(PROFESOR))

    filas = filas_del_cuadro(elementos, "UNIVERSIDAD")

    assert filas["UNIVERSIDAD"] == sustituir_simbolos(UNIVERSIDAD)
    assert filas["FACULTAD"] == sustituir_simbolos(FACULTAD)
    assert filas["ASIGNATURA"] == sustituir_simbolos(ASIGNATURA)
    for autor in AUTORES:
        assert sustituir_simbolos(autor) in filas["AUTORES"]
    assert "Simplex Paso a Paso" in filas["GENERADO"]


def test_el_pdf_trae_el_modelo_y_la_forma_extendida() -> None:
    contenido = contenido_de(archivo_de(PROFESOR))

    assert "Maximizar Z = 10x1 + 15x2" in contenido
    assert "15x1 + 20x2 >= 500" in contenido
    assert "se resta el exceso H2 y se suma la artificial A1" in contenido


def test_el_pdf_tiene_un_bloque_por_cada_paso_del_desarrollo() -> None:
    archivo = archivo_de(PROFESOR)
    solucion = archivo.solucion
    assert solucion is not None
    del_planteamiento = {
        TipoPaso.MODELO_ORIGINAL,
        TipoPaso.CLASIFICACION,
        TipoPaso.FORMA_EXTENDIDA,
    }
    pasos = [paso for paso in solucion.pasos if paso.tipo not in del_planteamiento]

    contenido = contenido_de(archivo)

    for paso in pasos:
        assert f"Paso {paso.indice + 1}" in contenido
        assert sustituir_simbolos(paso.titulo) in contenido


def test_el_pdf_escribe_las_operaciones_valor_por_valor() -> None:
    contenido = contenido_de(archivo_de(PROFESOR))

    assert "R3' = 1/8 R3" in contenido
    assert "después [ 0 1 0 0 0 1/8 25/2 ]" in contenido


def test_el_pdf_dibuja_una_tabla_por_cada_paso_que_la_tenga() -> None:
    archivo = archivo_de(PROFESOR)
    solucion = archivo.solucion
    assert solucion is not None
    con_tabla = sum(1 for paso in solucion.pasos if paso.tabla is not None)

    elementos = elementos_del_pdf(archivo)
    tablas = [
        hijo
        for elemento in elementos
        if isinstance(elemento, KeepTogether)
        for hijo in elemento._content
        if isinstance(hijo, Table)
    ]

    # Cada paso con tabla aporta la suya; la prueba de razón aporta además su propia tabla.
    assert len(tablas) >= con_tabla


def test_la_tabla_empieza_por_base_y_despues_cb() -> None:
    archivo = archivo_de(PROFESOR)

    elementos = elementos_del_pdf(archivo)
    primera = next(
        hijo
        for elemento in elementos
        if isinstance(elemento, KeepTogether)
        for hijo in elemento._content
        if isinstance(hijo, Table)
    )

    # Fila 0: Cj. Fila 1: encabezados. Fila 2 en adelante: una por variable básica.
    assert primera._cellvalues[1][:3] == ["Base", "Cb", "b(X0)"]
    assert primera._cellvalues[2][:2] == ["H1", "0"]
    assert primera._cellvalues[-1][:2] == ["Wj - Cj", ""]


def test_la_fila_cj_no_usa_la_flecha_que_la_fuente_no_tiene() -> None:
    elementos = elementos_del_pdf(archivo_de(PROFESOR))
    primera = next(
        hijo
        for elemento in elementos
        if isinstance(elemento, KeepTogether)
        for hijo in elemento._content
        if isinstance(hijo, Table)
    )

    # Helvetica no trae «→»: sin cambiarla, el PDF mostraba «Cj fi».
    assert primera._cellvalues[0][1] == "Cj ->"


class LienzoDePrueba:
    """Anota lo que se le manda dibujar, para revisar el encabezado y el pie sin abrir el PDF."""

    def __init__(self) -> None:
        self.textos: list[str] = []
        self.imagenes: list[str] = []
        self._pagesize = A4

    def drawString(self, x: float, y: float, texto: str) -> None:  # noqa: N802 - ReportLab
        self.textos.append(texto)

    drawRightString = drawString  # noqa: N815 - ReportLab

    def drawImage(self, ruta: str, *args: object, **kwargs: object) -> None:  # noqa: N802
        self.imagenes.append(ruta)

    def __getattr__(self, nombre: str):  # type: ignore[no-untyped-def]
        """Lo demás (setFont, line, saveState…) no se revisa: se ignora."""
        return lambda *args, **kwargs: None


def test_el_encabezado_lleva_el_logo_de_la_facultad_y_el_problema() -> None:
    lienzo = LienzoDePrueba()

    ancho, alto = A4
    _dibujar_encabezado(lienzo, ancho, alto, "Max 10x1 + 15x2")

    assert lienzo.imagenes == [str(LOGO_FACULTAD)]
    assert lienzo.textos == ["Max 10x1 + 15x2"]
    assert LOGO_FACULTAD.exists()


def test_el_pie_lleva_los_autores_y_el_numero_de_pagina() -> None:
    lienzo = LienzoDePrueba()

    _dibujar_pie(lienzo, A4[0], 3, 15)

    assert "Página 3 de 15" in lienzo.textos
    for autor in AUTORES:
        assert sustituir_simbolos(autor) in lienzo.textos[0]


def test_todas_las_hojas_llevan_encabezado_y_numero() -> None:
    """El total de hojas solo se sabe al final: el lienzo las guarda y las pinta al guardar."""
    pdf = construir_pdf(archivo_de(PROFESOR))
    hojas = len(re.findall(rb"/Type\s*/Page[^s]", pdf))

    dibujadas = _texto_de_cada_hoja(pdf)

    assert hojas > 1
    assert len(dibujadas) == hojas
    for numero, texto in enumerate(dibujadas, start=1):
        assert f"P\\341gina {numero} de {hojas}" in texto


def test_el_lienzo_numerado_se_puede_crear() -> None:
    assert issubclass(lienzo_numerado("Título"), Canvas)


def test_la_hoja_va_horizontal_solo_con_tablas_anchas() -> None:
    chico = Problema.model_validate(
        {
            "objetivo": "max",
            "coef_objetivo": ["3", "5"],
            "restricciones": [
                {"coeficientes": ["1", ""], "signo": "<=", "lado_derecho": "4"},
                {"coeficientes": ["", "2"], "signo": "<=", "lado_derecho": "12"},
            ],
        }
    )
    ancho = Problema.model_validate(
        {
            "objetivo": "max",
            "coef_objetivo": ["1"] * 6,
            "restricciones": [
                {"coeficientes": ["1"] * 6, "signo": "<=", "lado_derecho": "10"} for _ in range(4)
            ],
        }
    )

    assert tamano_de_pagina(resolver_problema(chico)) == A4
    assert tamano_de_pagina(resolver_problema(ancho)) == landscape(A4)


def test_cambia_los_simbolos_que_la_fuente_no_tiene() -> None:
    assert texto_pdf("x1 ≤ 400 y x2 ≥ 0") == "x1 &lt;= 400 y x2 &gt;= 0"
    assert texto_pdf("−3") == "-3"
    assert texto_pdf("Σ A") == "Suma A"


def test_las_formulas_se_leen_sin_latex() -> None:
    assert formula_legible(r"R_{2}' = -20\,R_{3}' + R_{2}") == "R2' = -20 R3' + R2"
    assert formula_legible(r"R_{3}' = \frac{1}{8}\,R_{3}") == "R3' = 1/8 R3"
    assert formula_legible(r"x_{1} + H_{1} = 400") == "x1 + H1 = 400"


def test_avisa_si_el_archivo_no_trae_la_solucion() -> None:
    archivo = ArchivoSimplex(problema=PROFESOR)

    with pytest.raises(ValueError, match="no trae la solución"):
        construir_pdf(archivo)
