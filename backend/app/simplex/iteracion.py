"""Una iteración del simplex registrando cada operación como un paso (PLAN.md §8, paso 7)."""

from dataclasses import dataclass
from fractions import Fraction
from typing import Literal

from app.schemas.problema import Objetivo
from app.simplex.comprobacion import comprobar_zj
from app.simplex.operaciones import (
    aplicar_fila_pivote,
    aplicar_operacion_fila,
    aplicar_operacion_fila_z,
)
from app.simplex.pasos import (
    NombresFilas,
    PasoComprobacionZj,
    PasoFilaPivote,
    PasoFilaSinCambio,
    PasoMotor,
    PasoOperacionFila,
    PasoOperacionFilaZ,
    PasoPruebaOptimalidad,
    PasoPruebaRazon,
    PasoSolucionActual,
    PasoVariableEntra,
    PasoVariableSale,
)
from app.simplex.reglas import (
    elegir_variable_entra,
    elegir_variable_sale,
    es_no_acotado,
    prueba_optimalidad,
    prueba_razon,
)
from app.simplex.tabla import Tabla

FinIteracion = Literal["continua", "optimo", "no_acotado"]

LIMITE_ITERACIONES = 500


@dataclass(frozen=True)
class ResultadoIteracion:
    """Pasos registrados, tabla al terminar y cómo terminó.

    Si la tabla ya era óptima, la tabla no cambia y la prueba de optimalidad se registra sin
    número de iteración porque forma parte del resultado. Si no es acotado, la iteración se
    corta después de la prueba de razón.
    """

    pasos: tuple[PasoMotor, ...]
    tabla: Tabla
    fin: FinIteracion


def valores_basicos(tabla: Tabla) -> dict[str, Fraction]:
    """Cada variable básica toma el b de su fila (donde está el 1 de la matriz identidad)."""
    return dict(zip(tabla.base, tabla.b, strict=True))


def pivotear(
    tabla: Tabla, fila_pivote: int, columna: int, numero: int | None, nombres: NombresFilas
) -> tuple[Tabla, list[PasoMotor]]:
    """Gauss-Jordan sobre el pivote: fila pivote, cada otra fila y la fila Z, paso por paso.

    Si la fila Z ya tiene 0 en la columna pivote, no se opera.
    """
    pasos: list[PasoMotor] = []
    operacion = aplicar_fila_pivote(tabla, fila_pivote, columna)
    nombre, anterior = nombres.cambiar_fila(fila_pivote)
    tabla = operacion.tabla
    pasos.append(
        PasoFilaPivote(
            operacion=operacion,
            nombre=nombre,
            nombre_anterior=anterior,
            nombre_pivote=nombre,
            tabla=tabla,
            iteracion=numero,
        )
    )
    nombre_pivote = nombre

    for fila in range(tabla.num_filas):
        if fila == fila_pivote:
            continue
        if tabla.matriz[fila][columna] == 0:
            pasos.append(
                PasoFilaSinCambio(
                    fila=fila,
                    columna=columna,
                    nombre=nombres.fila(fila),
                    tabla=tabla,
                    iteracion=numero,
                )
            )
            continue
        operacion = aplicar_operacion_fila(tabla, fila, fila_pivote, columna)
        nombre, anterior = nombres.cambiar_fila(fila)
        tabla = operacion.tabla
        pasos.append(
            PasoOperacionFila(
                operacion=operacion,
                nombre=nombre,
                nombre_anterior=anterior,
                nombre_pivote=nombre_pivote,
                tabla=tabla,
                iteracion=numero,
            )
        )

    if tabla.fila_z[columna] == 0:
        return tabla, pasos
    operacion = aplicar_operacion_fila_z(tabla, fila_pivote, columna)
    nombre, anterior = nombres.cambiar_objetivo()
    tabla = operacion.tabla
    pasos.append(
        PasoOperacionFilaZ(
            operacion=operacion,
            nombre=nombre,
            nombre_anterior=anterior,
            nombre_pivote=nombre_pivote,
            tabla=tabla,
            iteracion=numero,
        )
    )
    return tabla, pasos


class DetectorCiclos:
    """Recuerda las bases visitadas. Si una se repite, el método está dando vueltas (ciclo)."""

    def __init__(self) -> None:
        self.vistas: set[frozenset[str]] = set()

    def repite(self, tabla: Tabla) -> bool:
        base = frozenset(tabla.base)
        if base in self.vistas:
            return True
        self.vistas.add(base)
        return False


def ejecutar_iteracion(
    tabla: Tabla, objetivo: Objetivo, numero: int, nombres: NombresFilas, bland: bool = False
) -> ResultadoIteracion:
    """Optimalidad, entra, razón, sale, fila pivote, demás filas, fila Z y comprobación.

    Con `bland` se elige qué entra y qué sale con la regla de Bland (menor índice).
    """
    optimalidad = prueba_optimalidad(tabla, objetivo)
    if optimalidad.termina:
        paso = PasoPruebaOptimalidad(optimalidad=optimalidad, tabla=tabla)
        return ResultadoIteracion(pasos=(paso,), tabla=tabla, fin="optimo")

    entrada = elegir_variable_entra(tabla, optimalidad, bland)
    columna = entrada.columna
    razones = prueba_razon(tabla, columna)
    if es_no_acotado(razones):
        pasos_fin: tuple[PasoMotor, ...] = (
            PasoPruebaOptimalidad(optimalidad=optimalidad, tabla=tabla, iteracion=numero),
            PasoVariableEntra(entrada=entrada, tabla=tabla, iteracion=numero),
            PasoPruebaRazon(columna=columna, razones=razones, tabla=tabla, iteracion=numero),
        )
        return ResultadoIteracion(pasos=pasos_fin, tabla=tabla, fin="no_acotado")

    indices_base = [tabla.columnas.index(basica) for basica in tabla.base] if bland else None
    salida = elegir_variable_sale(razones, indices_base)
    fila_pivote = salida.fila
    pasos: list[PasoMotor] = [
        PasoPruebaOptimalidad(optimalidad=optimalidad, tabla=tabla, iteracion=numero),
        PasoVariableEntra(entrada=entrada, tabla=tabla, iteracion=numero),
        PasoPruebaRazon(columna=columna, razones=razones, tabla=tabla, iteracion=numero),
        PasoVariableSale(
            salida=salida,
            columna=columna,
            sale=tabla.base[fila_pivote],
            pivote=tabla.matriz[fila_pivote][columna],
            tabla=tabla,
            iteracion=numero,
        ),
    ]

    tabla, pasos_pivoteo = pivotear(tabla, fila_pivote, columna, numero, nombres)
    pasos.extend(pasos_pivoteo)

    comprobacion = comprobar_zj(tabla)
    if not comprobacion.coincide:
        raise ArithmeticError("La fila Z no coincide con Σ(Cb × columna) − Cj")
    pasos.append(PasoComprobacionZj(comprobacion=comprobacion, tabla=tabla, iteracion=numero))
    pasos.append(
        PasoSolucionActual(
            valores=valores_basicos(tabla), valor_z=tabla.valor_z, tabla=tabla, iteracion=numero
        )
    )
    return ResultadoIteracion(pasos=tuple(pasos), tabla=tabla, fin="continua")
