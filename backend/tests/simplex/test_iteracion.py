from fractions import Fraction

from app.schemas.problema import Problema
from app.simplex.forma_extendida import construir_forma_extendida
from app.simplex.iteracion import ejecutar_iteracion
from app.simplex.pasos import (
    NombresFilas,
    PasoComprobacionZj,
    PasoFilaPivote,
    PasoFilaSinCambio,
    PasoOperacionFila,
    PasoOperacionFilaZ,
    PasoPruebaOptimalidad,
    PasoPruebaRazon,
    PasoSolucionActual,
    PasoVariableEntra,
    PasoVariableSale,
)
from app.simplex.tabla import Tabla
from app.simplex.tabla_inicial import calcular_fila_z_inicial, construir_tabla_inicial


def v(*valores: int | str) -> tuple[Fraction, ...]:
    return tuple(Fraction(valor) for valor in valores)


def tabla_caso_3() -> Tabla:
    """Max 3x1 + 5x2; x1 ≤ 4; 2x2 ≤ 12; 3x1 + 2x2 ≤ 18."""
    problema = Problema.model_validate(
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
    forma = construir_forma_extendida(problema)
    return calcular_fila_z_inicial(construir_tabla_inicial(forma, problema.coef_objetivo))


def test_registra_cada_operacion_de_la_iteracion_en_orden() -> None:
    resultado = ejecutar_iteracion(tabla_caso_3(), "max", 1, NombresFilas(3))

    assert resultado.fin == "continua"
    assert [type(paso) for paso in resultado.pasos] == [
        PasoPruebaOptimalidad,
        PasoVariableEntra,
        PasoPruebaRazon,
        PasoVariableSale,
        PasoFilaPivote,
        PasoFilaSinCambio,
        PasoOperacionFila,
        PasoOperacionFilaZ,
        PasoComprobacionZj,
        PasoSolucionActual,
    ]
    assert all(paso.iteracion == 1 for paso in resultado.pasos)


def test_primera_iteracion_del_caso_3() -> None:
    resultado = ejecutar_iteracion(tabla_caso_3(), "max", 1, NombresFilas(3))
    sale = resultado.pasos[3]
    ultimo = resultado.pasos[-1]

    assert isinstance(sale, PasoVariableSale)
    assert sale.sale == "H2"
    assert sale.pivote == 2
    assert resultado.tabla.base == ("H1", "x2", "H3")
    assert resultado.tabla.fila_completa(2) == v(3, 0, 0, -1, 1, 6)
    assert resultado.tabla.fila_z_completa() == v(-3, 0, 0, "5/2", 0, 30)
    assert isinstance(ultimo, PasoSolucionActual)
    assert ultimo.valores == {"H1": 4, "x2": 6, "H3": 6}
    assert ultimo.valor_z == 30


def test_nombra_las_filas_con_primas() -> None:
    nombres = NombresFilas(3)
    resultado = ejecutar_iteracion(tabla_caso_3(), "max", 1, nombres)
    pivote, sin_cambio, fila, fila_z = resultado.pasos[4:8]

    assert isinstance(pivote, PasoFilaPivote)
    assert (pivote.nombre, pivote.nombre_anterior) == ("R2'", "R2")
    assert isinstance(sin_cambio, PasoFilaSinCambio)
    assert sin_cambio.nombre == "R1"
    assert isinstance(fila, PasoOperacionFila)
    assert (fila.nombre, fila.nombre_anterior, fila.nombre_pivote) == ("R3'", "R3", "R2'")
    assert isinstance(fila_z, PasoOperacionFilaZ)
    assert (fila_z.nombre, fila_z.nombre_anterior) == ("Z'", "Z")

    segunda = ejecutar_iteracion(resultado.tabla, "max", 2, nombres)
    pivote_2 = segunda.pasos[4]
    assert isinstance(pivote_2, PasoFilaPivote)
    assert (pivote_2.nombre, pivote_2.nombre_anterior) == ("R3''", "R3'")


def test_termina_sin_cambiar_la_tabla_si_ya_es_optima() -> None:
    tabla = tabla_caso_3()
    nombres = NombresFilas(3)
    for numero in (1, 2):
        tabla = ejecutar_iteracion(tabla, "max", numero, nombres).tabla

    resultado = ejecutar_iteracion(tabla, "max", 3, nombres)

    assert resultado.fin == "optimo"
    assert resultado.tabla == tabla
    assert len(resultado.pasos) == 1
    assert resultado.pasos[0].iteracion is None
