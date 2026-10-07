"""Simplex normal completo: del modelo del usuario hasta la tabla óptima, paso por paso."""

from dataclasses import dataclass

from app.schemas.problema import Objetivo, Problema
from app.schemas.solucion import Clasificacion, Estado, ResultadoFinal
from app.simplex.clasificacion import clasificar
from app.simplex.forma_extendida import construir_forma_extendida
from app.simplex.iteracion import LIMITE_ITERACIONES, DetectorCiclos, ejecutar_iteracion
from app.simplex.normalizacion import normalizar
from app.simplex.pasos import (
    NombresFilas,
    PasoCasoEspecial,
    PasoCicloBland,
    PasoClasificacion,
    PasoFilaZInicial,
    PasoFormaExtendida,
    PasoLecturaResultado,
    PasoModeloOriginal,
    PasoMotor,
    PasoTablaInicial,
    PasoVariableEntra,
)
from app.simplex.reglas import columnas_con_optimos_multiples
from app.simplex.resultado import leer_resultado, leer_valores
from app.simplex.tabla import Tabla
from app.simplex.tabla_inicial import calcular_fila_z_inicial, construir_tabla_inicial


class RequiereDosFasesError(Exception):
    """El problema tiene restricciones ≥ o =: necesita variables artificiales y Dos Fases."""

    def __init__(self, clasificacion: Clasificacion) -> None:
        super().__init__(clasificacion.motivo)
        self.clasificacion = clasificacion


@dataclass(frozen=True)
class Desarrollo:
    """Todo lo que hizo el motor: el problema original, cada paso y cómo terminó.

    `resultado` es None cuando el problema no es acotado.
    """

    problema: Problema
    clasificacion: Clasificacion
    pasos: tuple[PasoMotor, ...]
    estado: Estado
    tabla_final: Tabla
    resultado: ResultadoFinal | None


@dataclass(frozen=True)
class Cierre:
    """Pasos desde la primera iteración hasta el resultado o el caso especial."""

    pasos: tuple[PasoMotor, ...]
    tabla: Tabla
    estado: Estado


def iterar_hasta_el_fin(tabla: Tabla, objetivo: Objetivo, nombres: NombresFilas) -> Cierre:
    """Itera hasta el óptimo (con la lectura del resultado) o hasta que no sea acotado.

    Si hay óptimos múltiples se agrega el caso especial después de la lectura.
    """
    pasos: list[PasoMotor] = []
    detector, bland = DetectorCiclos(), False
    for numero in range(1, LIMITE_ITERACIONES + 1):
        if not bland and detector.repite(tabla):
            bland = True
            pasos.append(PasoCicloBland(base=tabla.base, tabla=tabla, iteracion=numero))
        iteracion = ejecutar_iteracion(tabla, objetivo, numero, nombres, bland)
        pasos.extend(iteracion.pasos)
        tabla = iteracion.tabla
        if iteracion.fin == "optimo":
            pasos.append(
                PasoLecturaResultado(
                    valores=leer_valores(tabla), valor_z=tabla.valor_z, tabla=tabla
                )
            )
            estado = Estado.OPTIMO
            alternativas = columnas_con_optimos_multiples(tabla)
            if alternativas:
                pasos.append(
                    PasoCasoEspecial(
                        estado=Estado.MULTIPLES_OPTIMOS, columnas=alternativas, tabla=tabla
                    )
                )
                estado = Estado.MULTIPLES_OPTIMOS
            return Cierre(pasos=tuple(pasos), tabla=tabla, estado=estado)
        if iteracion.fin == "no_acotado":
            entra = next(paso for paso in iteracion.pasos if isinstance(paso, PasoVariableEntra))
            pasos.append(
                PasoCasoEspecial(
                    estado=Estado.NO_ACOTADO, columnas=(entra.entrada.columna,), tabla=tabla
                )
            )
            return Cierre(pasos=tuple(pasos), tabla=tabla, estado=Estado.NO_ACOTADO)
    raise RuntimeError(f"El simplex no terminó en {LIMITE_ITERACIONES} iteraciones")


def resolver_simplex_normal(problema: Problema) -> Desarrollo:
    """Normaliza, clasifica, arma la tabla inicial e itera hasta el óptimo o un caso especial.

    Lanza RequiereDosFasesError si alguna restricción (ya normalizada) es ≥ o =.
    """
    normalizacion = normalizar(problema)
    normalizado = normalizacion.problema
    clasificacion = clasificar(normalizado)
    pasos: list[PasoMotor] = [
        PasoModeloOriginal(problema=problema),
        PasoClasificacion(clasificacion=clasificacion, invertidas=normalizacion.invertidas),
    ]
    if clasificacion.tipo == "extendido":
        raise RequiereDosFasesError(clasificacion)

    forma = construir_forma_extendida(normalizado)
    pasos.extend(
        PasoFormaExtendida(
            fila=fila,
            restriccion=restriccion,
            holgura=forma.holguras[fila],
            invertida=fila in normalizacion.invertidas,
        )
        for fila, restriccion in enumerate(normalizado.restricciones)
    )

    tabla = construir_tabla_inicial(forma, normalizado.coef_objetivo)
    pasos.append(PasoTablaInicial(tabla=tabla, iteracion=0))
    tabla = calcular_fila_z_inicial(tabla)
    pasos.append(PasoFilaZInicial(cj=tabla.cj, tabla=tabla, iteracion=0))

    cierre = iterar_hasta_el_fin(tabla, problema.objetivo, NombresFilas(tabla.num_filas))
    pasos.extend(cierre.pasos)
    estado, tabla = cierre.estado, cierre.tabla

    return Desarrollo(
        problema=problema,
        clasificacion=clasificacion,
        pasos=tuple(pasos),
        estado=estado,
        tabla_final=tabla,
        resultado=None if estado == Estado.NO_ACOTADO else leer_resultado(tabla),
    )
