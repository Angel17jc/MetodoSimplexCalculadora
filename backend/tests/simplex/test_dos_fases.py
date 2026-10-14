from fractions import Fraction

import pytest

from app.schemas.problema import Problema
from app.simplex.comprobacion import comprobar_zj
from app.simplex.dos_fases import (
    anular_basicas,
    construir_tabla_fase_1,
    eliminar_redundantes,
    iterar_fase_1,
    preparar_fila_objetivo,
    sacar_artificiales,
)
from app.simplex.forma_extendida import construir_forma_extendida
from app.simplex.pasos import (
    NombresFilas,
    PasoFilaPivote,
    PasoFilaRedundante,
    PasoSacarArtificial,
    PasoVariableEntra,
    PasoVariableSale,
)
from app.simplex.tabla import Tabla


def v(*valores: int | str) -> tuple[Fraction, ...]:
    return tuple(Fraction(valor) for valor in valores)


def ejemplo_profesor() -> Problema:
    """Max 10x1 + 15x2; x1 ≤ 400; 15x1 + 20x2 ≥ 500; 8x2 = 100."""
    return Problema.model_validate(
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


def tabla_fase_1(problema: Problema) -> Tabla:
    return preparar_fila_objetivo(construir_tabla_fase_1(construir_forma_extendida(problema))).tabla


def test_fase_1_tiene_cj_menos_uno_en_las_artificiales() -> None:
    tabla = construir_tabla_fase_1(construir_forma_extendida(ejemplo_profesor()))

    assert tabla.nombre_objetivo == "W"
    assert tabla.columnas == ("x1", "x2", "H1", "H2", "A1", "A2")
    assert tabla.cj == v(0, 0, 0, 0, -1, -1)
    assert tabla.base == ("H1", "A1", "A2")
    assert tabla.cb == v(0, -1, -1)
    assert tabla.b == v(400, 500, 100)


def test_fase_1_rechaza_problemas_sin_artificiales() -> None:
    problema = ejemplo_profesor()
    problema.restricciones = problema.restricciones[:1]

    with pytest.raises(ValueError, match="artificiales"):
        construir_tabla_fase_1(construir_forma_extendida(problema))


def test_fila_w_inicial_es_cero_menos_w() -> None:
    tabla = construir_tabla_fase_1(construir_forma_extendida(ejemplo_profesor()))

    preparacion = preparar_fila_objetivo(tabla)

    assert preparacion.inicial.fila_z_completa() == v(0, 0, 0, 0, 1, 1, 0)


def test_anula_cada_artificial_basica_con_una_operacion_de_fila() -> None:
    tabla = construir_tabla_fase_1(construir_forma_extendida(ejemplo_profesor()))

    operaciones = preparar_fila_objetivo(tabla).operaciones

    assert [op.fila_pivote for op in operaciones] == [1, 2]
    assert [op.factor for op in operaciones] == list(v(-1, -1))
    assert operaciones[0].despues == v(-15, -20, 0, 1, 0, 1, -500)
    assert operaciones[1].despues == v(-15, -28, 0, 1, 0, 0, -600)


def test_tabla_inicial_de_fase_1_del_ejemplo_del_profesor() -> None:
    tabla = preparar_fila_objetivo(
        construir_tabla_fase_1(construir_forma_extendida(ejemplo_profesor()))
    ).tabla

    assert tabla.matriz == (
        v(1, 0, 1, 0, 0, 0),
        v(15, 20, 0, -1, 1, 0),
        v(0, 8, 0, 0, 0, 1),
    )
    assert tabla.fila_z_completa() == v(-15, -28, 0, 1, 0, 0, -600)
    assert comprobar_zj(tabla).coincide


def test_no_opera_las_filas_cuya_basica_ya_tiene_cero() -> None:
    tabla = construir_tabla_fase_1(construir_forma_extendida(ejemplo_profesor()))

    assert anular_basicas(tabla) == ()


def test_fase_1_del_ejemplo_del_profesor_termina_factible_en_dos_iteraciones() -> None:
    tabla = tabla_fase_1(ejemplo_profesor())

    resultado = iterar_fase_1(tabla, NombresFilas(tabla.num_filas, "W"))

    assert resultado.fin == "factible"
    assert resultado.iteraciones == 2
    assert resultado.tabla.base == ("H1", "x1", "x2")
    assert resultado.tabla.b == v("1150/3", "50/3", "25/2")
    assert resultado.tabla.fila_z_completa() == v(0, 0, 0, 0, 1, 1, 0)


def test_fase_1_sigue_los_pasos_del_profesor() -> None:
    """Iteración 1: entra x2 y sale A2. Iteración 2: entra x1 y sale A1."""
    tabla = tabla_fase_1(ejemplo_profesor())

    resultado = iterar_fase_1(tabla, NombresFilas(tabla.num_filas, "W"))

    entradas = [paso.entrada for paso in resultado.pasos if isinstance(paso, PasoVariableEntra)]
    salidas = [paso.sale for paso in resultado.pasos if isinstance(paso, PasoVariableSale)]
    assert [entrada.columna for entrada in entradas] == [1, 0]
    assert salidas == ["A2", "A1"]


def test_fase_1_con_w_negativo_es_infactible() -> None:
    """Caso 6: Max x1 + x2; x1 + x2 ≤ 2; x1 + x2 ≥ 4."""
    problema = Problema.model_validate(
        {
            "objetivo": "max",
            "coef_objetivo": ["1", "1"],
            "restricciones": [
                {"coeficientes": ["1", "1"], "signo": "<=", "lado_derecho": "2"},
                {"coeficientes": ["1", "1"], "signo": ">=", "lado_derecho": "4"},
            ],
        }
    )
    tabla = tabla_fase_1(problema)

    resultado = iterar_fase_1(tabla, NombresFilas(tabla.num_filas, "W"))

    assert resultado.fin == "infactible"
    assert resultado.tabla.valor_z == -2
    assert "A1" in resultado.tabla.base


def resolver_fase_1(
    restricciones: list[tuple[list[str], str, str]],
) -> tuple[Tabla, NombresFilas]:
    problema = Problema.model_validate(
        {
            "objetivo": "max",
            "coef_objetivo": ["1", "1"],
            "restricciones": [
                {"coeficientes": coeficientes, "signo": signo, "lado_derecho": lado_derecho}
                for coeficientes, signo, lado_derecho in restricciones
            ],
        }
    )
    tabla = tabla_fase_1(problema)
    nombres = NombresFilas(tabla.num_filas, "W")
    resultado = iterar_fase_1(tabla, nombres)
    assert resultado.fin == "factible"
    return resultado.tabla, nombres


def test_saca_la_artificial_basica_con_valor_cero() -> None:
    """2x1 + x2 = 2; x1 + x2 ≥ 2: A2 termina la Fase 1 en la base con valor 0."""
    tabla, nombres = resolver_fase_1([(["2", "1"], "=", "2"), (["1", "1"], ">=", "2")])
    assert tabla.base == ("x2", "A2")

    final, pasos = sacar_artificiales(tabla, nombres)

    sacar = pasos[0]
    assert isinstance(sacar, PasoSacarArtificial)
    assert (sacar.artificial, sacar.columna, sacar.pivote) == ("A2", 0, Fraction(-1))
    assert isinstance(pasos[1], PasoFilaPivote)
    assert final.base == ("x2", "x1")
    assert final.b == v(2, 0)
    assert comprobar_zj(final).coincide


def test_no_saca_artificiales_sin_otra_columna_distinta_de_cero() -> None:
    tabla, nombres = resolver_fase_1([(["1", "1"], "=", "2"), (["2", "2"], "=", "4")])

    final, pasos = sacar_artificiales(tabla, nombres)

    assert pasos == ()
    assert final == tabla


def test_elimina_la_restriccion_redundante() -> None:
    """Caso 11: x1 + x2 = 2 y 2x1 + 2x2 = 4 son la misma restricción."""
    tabla, nombres = resolver_fase_1(
        [(["1", "1"], "=", "2"), (["2", "2"], "=", "4"), (["1", ""], "<=", "1")]
    )
    assert tabla.base == ("x2", "A2", "x1")

    final, pasos = eliminar_redundantes(tabla, nombres)

    assert len(pasos) == 1
    redundante = pasos[0]
    assert isinstance(redundante, PasoFilaRedundante)
    assert (redundante.fila, redundante.artificial) == (1, "A2")
    assert redundante.nombre.startswith("R2")
    assert final.base == ("x2", "x1")
    assert final.b == v(1, 1)
    assert nombres.fila(1).startswith("R3")
