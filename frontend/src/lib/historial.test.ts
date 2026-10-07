import { beforeEach, describe, expect, it } from 'vitest'

import type { Problema, RespuestaResolver } from '@/lib/api/cliente'
import { leerHistorial, limpiarHistorial, quitar, registrar, tituloDe } from '@/lib/historial'

function problema(coeficientes: string[], objetivo: Problema['objetivo'] = 'max'): Problema {
  return {
    objetivo,
    coef_objetivo: coeficientes,
    restricciones: [
      { coeficientes: coeficientes.map(() => '1'), signo: '<=', lado_derecho: '4' },
    ],
  }
}

function respuesta(datos: Problema, z: string | null = '36'): RespuestaResolver {
  return {
    version_formato: 1,
    problema: datos,
    clasificacion: { tipo: 'normal', motivo: 'Solo restricciones ≤' },
    estado: z ? 'optimo' : 'no_acotado',
    pasos: [],
    resultado: z ? { variables: { x1: '2' }, holguras: {}, z } : null,
  }
}

describe('título del problema', () => {
  it('se arma con la función objetivo', () => {
    expect(tituloDe(problema(['10', '15']))).toBe('Max 10x1 + 15x2')
  })

  it('omite los ceros y el coeficiente 1', () => {
    expect(tituloDe(problema(['1', '', '4'], 'min'))).toBe('Min x1 + 4x3')
  })

  it('escribe los negativos con el signo menos', () => {
    expect(tituloDe(problema(['-3', '5']))).toBe('Max − 3x1 + 5x2')
  })
})

describe('historial del navegador', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('empieza vacío', () => {
    expect(leerHistorial()).toEqual([])
  })

  it('guarda el problema resuelto con su resultado', () => {
    registrar(respuesta(problema(['3', '5'])))

    const [entrada] = leerHistorial()
    expect(entrada.titulo).toBe('Max 3x1 + 5x2')
    expect(entrada.estado).toBe('optimo')
    expect(entrada.z).toBe('36')
    expect(entrada.problema.coef_objetivo).toEqual(['3', '5'])
  })

  it('pone el más reciente primero', () => {
    registrar(respuesta(problema(['1'])))
    registrar(respuesta(problema(['2'])))

    expect(leerHistorial().map((entrada) => entrada.titulo)).toEqual(['Max 2x1', 'Max x1'])
  })

  it('no repite el mismo problema: lo sube al principio', () => {
    registrar(respuesta(problema(['1'])))
    registrar(respuesta(problema(['2'])))
    registrar(respuesta(problema(['1'])))

    expect(leerHistorial().map((entrada) => entrada.titulo)).toEqual(['Max x1', 'Max 2x1'])
  })

  it('guarda sin resultado los problemas sin solución', () => {
    registrar(respuesta(problema(['1']), null))

    expect(leerHistorial()[0]).toMatchObject({ estado: 'no_acotado', z: null })
  })

  it('guarda como máximo 20', () => {
    for (let numero = 1; numero <= 25; numero += 1) {
      registrar(respuesta(problema([String(numero)])))
    }

    const entradas = leerHistorial()
    expect(entradas).toHaveLength(20)
    expect(entradas[0].titulo).toBe('Max 25x1')
  })

  it('quita una entrada y vacía el historial', () => {
    registrar(respuesta(problema(['1'])))
    const [entrada] = registrar(respuesta(problema(['2'])))

    expect(quitar(entrada.id).map((otra) => otra.titulo)).toEqual(['Max x1'])
    expect(limpiarHistorial()).toEqual([])
    expect(leerHistorial()).toEqual([])
  })

  it('aguanta datos corruptos en el navegador', () => {
    window.localStorage.setItem('simplex:historial', 'no es json')

    expect(leerHistorial()).toEqual([])
  })
})
