"""Simplex extendido (Dos Fases): la Fase 1 busca una base sin artificiales con Max W = −ΣA."""

from collections.abc import Sequence
from dataclasses import dataclass, replace
from fractions import Fraction
from typing import Literal

from app.schemas.problema import Problema
from app.schemas.solucion import Estado
from app.simplex.clasificacion import clasificar
from app.simplex.comprobacion import comprobar_zj
from app.simplex.forma_extendida import FormaExtendida, construir_forma_extendida
from app.simplex.iteracion import (
    LIMITE_ITERACIONES,
    DetectorCiclos,
    ejecutar_iteracion,
    pivotear,
)
from app.simplex.normalizacion import normalizar
from app.simplex.operaciones import Operacion, aplicar_operacion_fila_z
from app.simplex.pasos import (
    NombresFilas,
    PasoAnularBasica,
    PasoCasoEspecial,
    PasoCicloBland,
    PasoClasificacion,
    PasoFilaRedundante,
    PasoFilaZInicial,
    PasoFinFase1,
    PasoFormaExtendida,
    PasoInicioFase2,
    PasoModeloOriginal,
    PasoMotor,
    PasoSacarArtificial,
    PasoTablaInicial,
)
from app.simplex.resultado import es_artificial, leer_resultado
from app.simplex.simplex_normal import Desarrollo, iterar_hasta_el_fin
from app.simplex.tabla import Tabla


def construir_tabla_fase_1(forma: FormaExtendida) -> Tabla:
    """Arma la tabla de la Fase 1 con `Max W = −A1 − A2 − …`.

    Cj es −1 en las artificiales y 0 en las demás columnas; Cb es el Cj de la básica de cada
    fila, así que vale −1 en las filas de las artificiales. La fila W queda en 0: se escribe
    en el paso siguiente.
    """
    if not forma.artificiales:
        raise ValueError("La Fase 1 solo se usa si hay variables artificiales")

    columnas = forma.columnas
    cj = tuple(Fraction(-1 if columna in forma.artificiales else 0) for columna in columnas)
    cb = tuple(cj[columnas.index(basica)] for basica in forma.base)
    return Tabla(
        columnas=columnas,
        cj=cj,
        base=forma.base,
        cb=cb,
        b=forma.b,
        matriz=forma.matriz,
        fila_z=tuple(Fraction(0) for _ in columnas),
        valor_z=Fraction(0),
        nombre_objetivo="W",
    )


@dataclass(frozen=True)
class PreparacionObjetivo:
    """Fila W (o Z) escrita como `0 − W` y las operaciones que anulan sus columnas básicas.

    `inicial` es la tabla justo después de `0 − W`; `operaciones` deja 0 bajo cada básica,
    una por fila, de arriba hacia abajo.
    """

    inicial: Tabla
    operaciones: tuple[Operacion, ...]

    @property
    def tabla(self) -> Tabla:
        return self.operaciones[-1].tabla if self.operaciones else self.inicial


def escribir_objetivo_inicial(tabla: Tabla) -> Tabla:
    """`0 − W`: cada Cj multiplicado por −1 y el valor en 0.

    De `W = −A1 − A2` sale `W + A1 + A2 = 0`, así que la fila es [0, …, 1, 1 | 0].
    """
    return tabla.con_fila_z((*(-cj for cj in tabla.cj), Fraction(0)))


def anular_basicas(tabla: Tabla) -> tuple[Operacion, ...]:
    """Deja 0 en la fila W bajo cada variable básica con `W' = (−v)·Ri + W`.

    v es el valor de la fila W en la columna de la básica de la fila i; si ya es 0, esa fila
    no se usa. Cada básica tiene 1 en su fila, así que basta una operación por fila.
    """
    operaciones: list[Operacion] = []
    for fila, basica in enumerate(tabla.base):
        columna = tabla.columnas.index(basica)
        if tabla.fila_z[columna] == 0:
            continue
        operacion = aplicar_operacion_fila_z(tabla, fila, columna)
        operaciones.append(operacion)
        tabla = operacion.tabla
    return tuple(operaciones)


def pasos_de_preparacion(
    preparacion: PreparacionObjetivo, nombres: NombresFilas
) -> tuple[PasoMotor, ...]:
    """`0 − W` (o `0 − Z`) y cada `W' = (−v)·Ri + W`, en la tabla inicial (iteración 0)."""
    inicial = preparacion.inicial
    pasos: list[PasoMotor] = [PasoFilaZInicial(cj=inicial.cj, tabla=inicial, iteracion=0)]
    for operacion in preparacion.operaciones:
        nombre, anterior = nombres.cambiar_objetivo()
        pasos.append(
            PasoAnularBasica(
                operacion=operacion,
                nombre=nombre,
                nombre_anterior=anterior,
                nombre_pivote=nombres.fila(operacion.fila_pivote),
                tabla=operacion.tabla,
                iteracion=0,
            )
        )
    return tuple(pasos)


def preparar_fila_objetivo(tabla: Tabla) -> PreparacionObjetivo:
    """Escribe `0 − W` y anula las básicas: la fila queda igual a Zj − Cj calculado con Cb."""
    inicial = escribir_objetivo_inicial(tabla)
    return PreparacionObjetivo(inicial=inicial, operaciones=anular_basicas(inicial))


FinFase1 = Literal["factible", "infactible"]


@dataclass(frozen=True)
class ResultadoFase1:
    """Pasos de las iteraciones de la Fase 1, tabla final y conclusión según W.

    `iteraciones` es el número de la última iteración, para seguir contando en la Fase 2.
    """

    pasos: tuple[PasoMotor, ...]
    tabla: Tabla
    iteraciones: int
    fin: FinFase1


def iterar_fase_1(tabla: Tabla, nombres: NombresFilas) -> ResultadoFase1:
    """Itera con la regla de maximizar hasta que toda la fila W sea ≥ 0.

    W = −ΣA nunca es positivo, así que la Fase 1 no puede ser no acotada. Al terminar:
    W < 0 significa que alguna artificial sigue con valor y el problema es **infactible**;
    W = 0 significa que hay solución factible y se pasa a la Fase 2.
    """
    pasos: list[PasoMotor] = []
    detector, bland = DetectorCiclos(), False
    for numero in range(1, LIMITE_ITERACIONES + 1):
        if not bland and detector.repite(tabla):
            bland = True
            pasos.append(PasoCicloBland(base=tabla.base, tabla=tabla, iteracion=numero))
        iteracion = ejecutar_iteracion(tabla, "max", numero, nombres, bland)
        pasos.extend(iteracion.pasos)
        tabla = iteracion.tabla
        if iteracion.fin == "optimo":
            return ResultadoFase1(
                pasos=tuple(pasos),
                tabla=tabla,
                iteraciones=numero - 1,
                fin="infactible" if tabla.valor_z < 0 else "factible",
            )
        if iteracion.fin == "no_acotado":
            raise RuntimeError("La Fase 1 no puede ser no acotada: W nunca es positivo")
    raise RuntimeError(f"La Fase 1 no terminó en {LIMITE_ITERACIONES} iteraciones")


def columna_para_sacar(tabla: Tabla, fila: int) -> int | None:
    """Primera columna no artificial con valor distinto de 0 en la fila, o None si no hay."""
    for columna, nombre in enumerate(tabla.columnas):
        if not es_artificial(nombre) and tabla.matriz[fila][columna] != 0:
            return columna
    return None


def sacar_artificiales(tabla: Tabla, nombres: NombresFilas) -> tuple[Tabla, tuple[PasoMotor, ...]]:
    """Saca de la base cada artificial que terminó la Fase 1 con valor 0.

    En su fila entra la primera columna no artificial con valor distinto de 0 y se hace
    Gauss-Jordan sobre ese pivote. Como b = 0, el pivote puede ser negativo sin que ningún
    lado derecho cambie. Las filas que solo tienen ceros fuera de las artificiales se dejan:
    son restricciones redundantes.
    """
    pasos: list[PasoMotor] = []
    for fila in range(tabla.num_filas):
        artificial = tabla.base[fila]
        if not es_artificial(artificial):
            continue
        if tabla.b[fila] != 0:
            raise ValueError(f"{artificial} vale {tabla.b[fila]}: el problema es infactible")
        columna = columna_para_sacar(tabla, fila)
        if columna is None:
            continue
        pasos.append(
            PasoSacarArtificial(
                fila=fila,
                artificial=artificial,
                columna=columna,
                pivote=tabla.matriz[fila][columna],
                tabla=tabla,
            )
        )
        tabla, pasos_pivoteo = pivotear(tabla, fila, columna, None, nombres)
        pasos.extend(pasos_pivoteo)
    return tabla, tuple(pasos)


def eliminar_redundantes(
    tabla: Tabla, nombres: NombresFilas
) -> tuple[Tabla, tuple[PasoMotor, ...]]:
    """Elimina las filas cuya artificial sigue básica y no tienen otro valor distinto de 0.

    Esa restricción es combinación de las demás (por ejemplo, la misma igualdad repetida):
    quitarla no cambia las soluciones. Se usa después de `sacar_artificiales`.

    La fila W ya no se recalcula: la fila eliminada solo tenía valores en las columnas
    artificiales, y esas columnas se eliminan al pasar a la Fase 2.
    """
    pasos: list[PasoMotor] = []
    fila = 0
    while fila < tabla.num_filas:
        artificial = tabla.base[fila]
        if es_artificial(artificial) and columna_para_sacar(tabla, fila) is None:
            tabla = tabla.sin_fila(fila)
            nombre = nombres.eliminar_fila(fila)
            pasos.append(
                PasoFilaRedundante(fila=fila, nombre=nombre, artificial=artificial, tabla=tabla)
            )
            continue
        fila += 1
    return tabla, tuple(pasos)


def eliminar_artificiales(tabla: Tabla) -> PasoFinFase1:
    """Cierra la Fase 1: con W = 0 y sin artificiales en la base, se quitan sus columnas.

    Las artificiales valen 0 y ya no hacen falta; en la Fase 2 no pueden volver a entrar.
    """
    if tabla.valor_z != 0:
        raise ValueError("Solo se pasa a la Fase 2 si W = 0")
    artificiales = tuple(columna for columna in tabla.columnas if es_artificial(columna))
    return PasoFinFase1(
        valor_w=tabla.valor_z,
        eliminadas=artificiales,
        tabla=tabla.sin_columnas(artificiales),
    )


def construir_tabla_fase_2(tabla: Tabla, coef_objetivo: Sequence[Fraction]) -> Tabla:
    """Pone los Cj del problema (0 en holguras y excesos) y el Cb de cada básica.

    La fila Z queda en 0: se escribe con `0 − Z` en el paso siguiente.
    """
    if any(es_artificial(columna) for columna in tabla.columnas):
        raise ValueError("Primero hay que eliminar las columnas artificiales")
    if len(coef_objetivo) > tabla.num_columnas:
        raise ValueError("Hay más coeficientes que columnas")

    cj = (*coef_objetivo, *(Fraction(0) for _ in tabla.columnas[len(coef_objetivo) :]))
    cb = tuple(cj[tabla.columnas.index(basica)] for basica in tabla.base)
    return replace(
        tabla,
        cj=cj,
        cb=cb,
        fila_z=tuple(Fraction(0) for _ in tabla.columnas),
        valor_z=Fraction(0),
        nombre_objetivo="Z",
    )


def preparar_fase_2(
    tabla: Tabla, coef_objetivo: Sequence[Fraction], nombres: NombresFilas
) -> tuple[Tabla, tuple[PasoMotor, ...]]:
    """Cj originales, `0 − Z` y una operación por cada básica con Cb ≠ 0.

    Al terminar, la fila Z es igual a Zj − Cj calculado con Cb y se puede iterar con la
    regla del objetivo (Max o Min).
    """
    nueva = construir_tabla_fase_2(tabla, coef_objetivo)
    preparacion = preparar_fila_objetivo(nueva)
    nombres.reiniciar_objetivo("Z")
    pasos = (
        PasoInicioFase2(cj=nueva.cj, tabla=nueva, iteracion=0),
        *pasos_de_preparacion(preparacion, nombres),
    )
    final = preparacion.tabla
    if not comprobar_zj(final).coincide:
        raise ArithmeticError("La fila Z no coincide con Σ(Cb × columna) − Cj")
    return final, pasos


def con_fase(pasos: Sequence[PasoMotor], fase: Literal[1, 2]) -> list[PasoMotor]:
    return [replace(paso, fase=fase) for paso in pasos]


def resolver_dos_fases(problema: Problema) -> Desarrollo:
    """Simplex extendido completo: forma extendida, Fase 1, transición y Fase 2.

    Si la Fase 1 termina con W < 0, el desarrollo acaba ahí con estado infactible.
    """
    normalizacion = normalizar(problema)
    normalizado = normalizacion.problema
    clasificacion = clasificar(normalizado)
    if clasificacion.tipo != "extendido":
        raise ValueError("Sin restricciones ≥ o = se resuelve con simplex normal")

    forma = construir_forma_extendida(normalizado)
    pasos: list[PasoMotor] = [
        PasoModeloOriginal(problema=problema),
        PasoClasificacion(clasificacion=clasificacion, invertidas=normalizacion.invertidas),
        *(
            PasoFormaExtendida(
                fila=fila,
                restriccion=restriccion,
                holgura=forma.agregadas[fila].holgura,
                artificial=forma.agregadas[fila].artificial,
                invertida=fila in normalizacion.invertidas,
            )
            for fila, restriccion in enumerate(normalizado.restricciones)
        ),
    ]

    tabla = construir_tabla_fase_1(forma)
    preparacion = preparar_fila_objetivo(tabla)
    nombres = NombresFilas(tabla.num_filas, "W")
    fase_1: list[PasoMotor] = [
        PasoTablaInicial(tabla=tabla, iteracion=0),
        *pasos_de_preparacion(preparacion, nombres),
    ]
    resultado_fase_1 = iterar_fase_1(preparacion.tabla, nombres)
    fase_1.extend(resultado_fase_1.pasos)
    tabla = resultado_fase_1.tabla

    if resultado_fase_1.fin == "infactible":
        con_valor = tuple(
            tabla.columnas.index(basica)
            for basica, valor in zip(tabla.base, tabla.b, strict=True)
            if es_artificial(basica) and valor != 0
        )
        fase_1.append(PasoCasoEspecial(estado=Estado.INFACTIBLE, columnas=con_valor, tabla=tabla))
        return Desarrollo(
            problema=problema,
            clasificacion=clasificacion,
            pasos=(*pasos, *con_fase(fase_1, 1)),
            estado=Estado.INFACTIBLE,
            tabla_final=tabla,
            resultado=None,
        )

    tabla, sacadas = sacar_artificiales(tabla, nombres)
    tabla, redundantes = eliminar_redundantes(tabla, nombres)
    fin_fase_1 = eliminar_artificiales(tabla)
    fase_1.extend((*sacadas, *redundantes, fin_fase_1))
    if fin_fase_1.tabla is None:
        raise ValueError("El fin de la Fase 1 necesita su tabla")

    tabla, inicio = preparar_fase_2(fin_fase_1.tabla, normalizado.coef_objetivo, nombres)
    cierre = iterar_hasta_el_fin(tabla, problema.objetivo, nombres)
    fase_2 = [*inicio, *cierre.pasos]
    return Desarrollo(
        problema=problema,
        clasificacion=clasificacion,
        pasos=(*pasos, *con_fase(fase_1, 1), *con_fase(fase_2, 2)),
        estado=cierre.estado,
        tabla_final=cierre.tabla,
        resultado=None if cierre.estado == Estado.NO_ACOTADO else leer_resultado(cierre.tabla),
    )
