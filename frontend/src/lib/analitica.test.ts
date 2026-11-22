import { describe, expect, it } from 'vitest'

import { antesDeEnviar, enmascararRuta } from '@/lib/analitica'

describe('enmascararRuta', () => {
  it('oculta el identificador de un enlace compartido', () => {
    expect(enmascararRuta('https://simplex.app/solucion/xbvZmdiZTEw')).toBe(
      'https://simplex.app/solucion/[enlace]',
    )
  })

  it('deja igual la solución del propio navegador, que no lleva identificador', () => {
    expect(enmascararRuta('https://simplex.app/solucion')).toBe('https://simplex.app/solucion')
  })

  it('no toca las demás páginas', () => {
    expect(enmascararRuta('https://simplex.app/calculadora')).toBe('https://simplex.app/calculadora')
    expect(enmascararRuta('https://simplex.app/nosotros')).toBe('https://simplex.app/nosotros')
  })

  it('devuelve la dirección tal cual si no se puede leer', () => {
    expect(enmascararRuta('esto no es una dirección')).toBe('esto no es una dirección')
  })
})

describe('antesDeEnviar', () => {
  it('entrega el evento con la dirección ya enmascarada', () => {
    const evento = { type: 'pageview', url: 'https://simplex.app/solucion/abc123' } as const

    expect(antesDeEnviar(evento)).toEqual({
      type: 'pageview',
      url: 'https://simplex.app/solucion/[enlace]',
    })
  })
})
