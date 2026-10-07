from datetime import UTC, datetime
from fractions import Fraction

from app.exportacion.archivo import construir_archivo, nombre_archivo, titulo_por_defecto
from app.schemas.archivo import ArchivoSimplex
from app.schemas.problema import Problema
from app.services.resolucion import resolver_problema

CASO_3 = Problema.model_validate(
    {
        "objetivo": "max",
        "coef_objetivo": ["3", "5"],
        "restricciones": [
            {"coeficientes": ["1", ""], "signo": "<=", "lado_derecho": "4"},
            {"coeficientes": ["", "2"], "signo": "<=", "lado_derecho": "12"},
            {"coeficientes": ["3", "2"], "signo": "<=", "lado_derecho": "18"},
        ],
    }
)


def problema(objetivo: str, coeficientes: list[str]) -> Problema:
    return Problema.model_validate(
        {
            "objetivo": objetivo,
            "coef_objetivo": coeficientes,
            "restricciones": [
                {
                    "coeficientes": ["1"] * len(coeficientes),
                    "signo": "<=",
                    "lado_derecho": "1",
                }
            ],
        }
    )


def test_titulo_sale_de_la_funcion_objetivo() -> None:
    assert titulo_por_defecto(problema("max", ["10", "15"])) == "Max 10x1 + 15x2"


def test_titulo_omite_los_coeficientes_en_cero_y_el_uno() -> None:
    assert titulo_por_defecto(problema("min", ["1", "", "4"])) == "Min x1 + 4x3"


def test_titulo_escribe_los_negativos_con_signo_menos() -> None:
    assert titulo_por_defecto(problema("max", ["-3", "5"])) == "Max − 3x1 + 5x2"


def test_titulo_de_una_funcion_objetivo_vacia() -> None:
    assert titulo_por_defecto(problema("max", ["", ""])) == "Max 0"


def test_nombre_del_archivo_sin_tildes_ni_simbolos() -> None:
    assert nombre_archivo("Max 10x1 + 15x2") == "max-10x1-15x2.simplex.json"
    assert nombre_archivo("Ejemplo del profesor (máx)") == "ejemplo-del-profesor-max.simplex.json"
    assert nombre_archivo("− + −") == "problema.simplex.json"


def test_el_archivo_lleva_el_problema_y_todo_el_desarrollo() -> None:
    solucion = resolver_problema(CASO_3)

    archivo = construir_archivo(CASO_3, solucion)

    assert archivo.formato == "simplex-paso-a-paso"
    assert archivo.version_formato == 1
    assert archivo.titulo == "Max 3x1 + 5x2"
    assert archivo.problema == CASO_3
    assert archivo.solucion is not None
    assert archivo.solucion.pasos == solucion.pasos
    assert archivo.exportado_en is not None
    assert archivo.exportado_en <= datetime.now(UTC)


def test_se_puede_poner_un_titulo_propio() -> None:
    archivo = construir_archivo(CASO_3, resolver_problema(CASO_3), titulo="Tarea 3")

    assert archivo.titulo == "Tarea 3"


def test_el_archivo_exportado_se_puede_volver_a_leer() -> None:
    archivo = construir_archivo(CASO_3, resolver_problema(CASO_3))

    leido = ArchivoSimplex.model_validate_json(archivo.model_dump_json())

    assert leido.problema == CASO_3
    assert leido.solucion is not None
    assert leido.solucion.resultado is not None
    assert leido.solucion.resultado.z == Fraction(36)
