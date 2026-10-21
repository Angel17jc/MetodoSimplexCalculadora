import re

import pytest
from reportlab.lib.pagesizes import A4, landscape
from reportlab.platypus import KeepTogether, Paragraph, Table

from app.exportacion.archivo import construir_archivo
from app.exportacion.pdf import (
    construir_pdf,
    elementos_del_pdf,
    formula_legible,
    sustituir_simbolos,
    tamano_de_pagina,
    texto_pdf,
)
from app.proyecto import AUTORES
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


def contenido_de(archivo: ArchivoSimplex) -> str:
    """Todo el texto del PDF con los espacios normalizados (Paragraph los colapsa)."""
    return re.sub(r"[ \t]+", " ", "\n".join(textos(elementos_del_pdf(archivo))))


def test_el_pdf_es_un_pdf() -> None:
    pdf = construir_pdf(archivo_de(PROFESOR))

    assert pdf.startswith(b"%PDF")
    assert len(pdf) > 10_000


def test_el_pdf_trae_el_encabezado_con_el_resultado() -> None:
    archivo = archivo_de(PROFESOR)
    elementos = elementos_del_pdf(archivo)

    assert archivo.titulo in contenido_de(archivo)

    # El resultado va en la ficha de la primera página: etiqueta a la izquierda, valor a la derecha.
    ficha = next(elemento for elemento in elementos if isinstance(elemento, Table))
    filas = {etiqueta: valor for etiqueta, valor in ficha._cellvalues}

    assert filas["Método"] == "Simplex extendido (Dos Fases)"
    assert filas["Estado"] == "Óptimo"
    assert filas["Solución"] == "x1 = 400, x2 = 25/2"
    assert filas["Z"] == "8375/2"


def test_el_pdf_lleva_la_universidad_y_los_autores() -> None:
    elementos = elementos_del_pdf(archivo_de(PROFESOR))

    encabezado = " ".join(textos(elementos)[:3])

    assert "Universidad Laica Eloy Alfaro de Manab" in encabezado
    for autor in AUTORES:
        assert sustituir_simbolos(autor) in encabezado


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
