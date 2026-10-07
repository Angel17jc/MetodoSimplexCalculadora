from typing import Any

import pytest

from app.schemas.problema import Problema
from app.schemas.solucion import Estado
from app.simplex.pasos import (
    PasoCasoEspecial,
    PasoClasificacion,
    PasoFilaZInicial,
    PasoFormaExtendida,
    PasoLecturaResultado,
    PasoModeloOriginal,
    PasoPruebaOptimalidad,
    PasoTablaInicial,
)
from app.simplex.simplex_normal import RequiereDosFasesError, resolver_simplex_normal

RESTRICCIONES_CASO_3 = [
    {"coeficientes": ["1", ""], "signo": "<=", "lado_derecho": "4"},
    {"coeficientes": ["", "2"], "signo": "<=", "lado_derecho": "12"},
    {"coeficientes": ["3", "2"], "signo": "<=", "lado_derecho": "18"},
]


def problema(objetivo: str, coef: list[str], restricciones: list[dict[str, Any]]) -> Problema:
    return Problema.model_validate(
        {"objetivo": objetivo, "coef_objetivo": coef, "restricciones": restricciones}
    )


def test_caso_3_llega_al_optimo() -> None:
    desarrollo = resolver_simplex_normal(problema("max", ["3", "5"], RESTRICCIONES_CASO_3))
    tabla = desarrollo.tabla_final

    assert desarrollo.estado == Estado.OPTIMO
    assert desarrollo.clasificacion.tipo == "normal"
    assert dict(zip(tabla.base, tabla.b, strict=True)) == {"S1": 2, "x2": 6, "x1": 2}
    assert tabla.valor_z == 36


def test_empieza_con_el_planteamiento_y_la_tabla_inicial() -> None:
    pasos = resolver_simplex_normal(problema("max", ["3", "5"], RESTRICCIONES_CASO_3)).pasos

    assert [type(paso) for paso in pasos[:7]] == [
        PasoModeloOriginal,
        PasoClasificacion,
        PasoFormaExtendida,
        PasoFormaExtendida,
        PasoFormaExtendida,
        PasoTablaInicial,
        PasoFilaZInicial,
    ]
    assert [paso.iteracion for paso in pasos[:7]] == [None, None, None, None, None, 0, 0]
    assert max(paso.iteracion or 0 for paso in pasos) == 2
    assert isinstance(pasos[-2], PasoPruebaOptimalidad)
    assert isinstance(pasos[-1], PasoLecturaResultado)


def test_lee_el_resultado_desde_la_matriz_identidad() -> None:
    desarrollo = resolver_simplex_normal(problema("max", ["3", "5"], RESTRICCIONES_CASO_3))
    lectura = desarrollo.pasos[-1]

    assert isinstance(lectura, PasoLecturaResultado)
    assert lectura.valores == {"x1": 2, "x2": 6, "S1": 2, "S2": 0, "S3": 0}
    assert desarrollo.resultado is not None
    assert desarrollo.resultado.variables == {"x1": 2, "x2": 6}
    assert desarrollo.resultado.holguras == {"S1": 2, "S2": 0, "S3": 0}
    assert desarrollo.resultado.z == 36


def test_caso_5_minimiza_sin_fase_1() -> None:
    desarrollo = resolver_simplex_normal(problema("min", ["-3", "-5"], RESTRICCIONES_CASO_3))

    assert desarrollo.estado == Estado.OPTIMO
    assert desarrollo.tabla_final.valor_z == -36


def test_minimizar_con_costos_positivos_ya_es_optimo_en_la_tabla_inicial() -> None:
    desarrollo = resolver_simplex_normal(problema("min", ["3", "5"], RESTRICCIONES_CASO_3))

    assert desarrollo.estado == Estado.OPTIMO
    assert desarrollo.tabla_final.valor_z == 0
    assert all(paso.iteracion in (None, 0) for paso in desarrollo.pasos)


def test_caso_7_no_acotado() -> None:
    restricciones = [{"coeficientes": ["1", "-1"], "signo": "<=", "lado_derecho": "1"}]

    desarrollo = resolver_simplex_normal(problema("max", ["1", "1"], restricciones))

    assert desarrollo.estado == Estado.NO_ACOTADO
    assert desarrollo.resultado is None
    ultimo = desarrollo.pasos[-1]
    assert isinstance(ultimo, PasoCasoEspecial)
    assert ultimo.estado == Estado.NO_ACOTADO
    assert ultimo.columnas == (1,)


def test_lado_derecho_negativo_con_menor_o_igual_queda_en_simplex_normal() -> None:
    restricciones = [{"coeficientes": ["-1", "-1"], "signo": ">=", "lado_derecho": "-4"}]

    desarrollo = resolver_simplex_normal(problema("max", ["1", "2"], restricciones))
    clasificacion = desarrollo.pasos[1]

    assert isinstance(clasificacion, PasoClasificacion)
    assert clasificacion.invertidas == (0,)
    assert desarrollo.tabla_final.valor_z == 8


def test_restricciones_mayor_o_igual_requieren_dos_fases() -> None:
    restricciones = [{"coeficientes": ["1", "1"], "signo": ">=", "lado_derecho": "2"}]

    with pytest.raises(RequiereDosFasesError, match="Dos Fases"):
        resolver_simplex_normal(problema("min", ["1", "1"], restricciones))


def test_caso_8_optimos_multiples() -> None:
    restricciones = [
        {"coeficientes": ["1", "2"], "signo": "<=", "lado_derecho": "5"},
        {"coeficientes": ["1", "1"], "signo": "<=", "lado_derecho": "4"},
    ]

    desarrollo = resolver_simplex_normal(problema("max", ["2", "4"], restricciones))

    assert desarrollo.estado == Estado.MULTIPLES_OPTIMOS
    assert desarrollo.resultado is not None
    assert desarrollo.resultado.z == 10
    ultimo = desarrollo.pasos[-1]
    assert isinstance(ultimo, PasoCasoEspecial)
    assert ultimo.columnas == (0,)
