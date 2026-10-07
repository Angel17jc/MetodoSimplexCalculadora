import { describe, expect, it } from 'vitest'

import { aDecimal, mostrarFraccion } from '@/features/modelo/fraccion'

describe('mostrar valores de la solución', () => {
  it('usa el signo menos tipográfico en las fracciones', () => {
    expect(mostrarFraccion('-5/2')).toBe('−5/2')
  })

  it('convierte a decimal con hasta 4 cifras y sin ceros de más', () => {
    expect(aDecimal('25/2')).toBe('12.5')
    expect(aDecimal('1/3')).toBe('0.3333')
    expect(aDecimal('-1/6')).toBe('−0.1667')
    expect(aDecimal('8375/2')).toBe('4187.5')
    expect(aDecimal('400')).toBe('400')
  })

  it('no muestra −0', () => {
    expect(aDecimal('-1/100000')).toBe('0')
  })
})
