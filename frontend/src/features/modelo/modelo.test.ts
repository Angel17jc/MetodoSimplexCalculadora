import { describe, expect, it } from 'vitest'

import { avisoRestriccion, signoEfectivo, usaDosFases } from '@/features/modelo/modelo'

describe('avisoRestriccion', () => {
  it('avisa la variable artificial en ≥ y =', () => {
    expect(avisoRestriccion('>=', '500')).toBe(
      'Esta restricción usará variable artificial (Dos Fases).',
    )
    expect(avisoRestriccion('=', '100')).toBe(
      'Esta restricción usará variable artificial (Dos Fases).',
    )
  })

  it('no avisa nada en ≤ con lado derecho positivo, vacío o cero', () => {
    expect(avisoRestriccion('<=', '400')).toBeNull()
    expect(avisoRestriccion('<=', '')).toBeNull()
    expect(avisoRestriccion('<=', '-0')).toBeNull()
  })

  it('con lado derecho negativo explica que el signo se invierte', () => {
    expect(avisoRestriccion('<=', '-2')).toContain('pasará a ≥ y usará variable artificial')
    expect(avisoRestriccion('>=', '-1/2')).toContain('pasará a ≤ (sin variable artificial)')
    expect(avisoRestriccion('=', '-3')).toBe(
      'Esta restricción usará variable artificial (Dos Fases).',
    )
  })
})

describe('signoEfectivo y usaDosFases', () => {
  it('invierte ≤ y ≥ cuando el lado derecho es negativo, aunque tenga espacios', () => {
    expect(signoEfectivo('<=', ' -5')).toBe('>=')
    expect(signoEfectivo('>=', '-1/2')).toBe('<=')
    expect(signoEfectivo('=', '-3')).toBe('=')
    expect(signoEfectivo('<=', '-0')).toBe('<=')
    expect(signoEfectivo('<=', '4')).toBe('<=')
  })

  it('usa Dos Fases si alguna restricción queda como ≥ o =', () => {
    expect(usaDosFases([{ signo: '<=', lado_derecho: '4' }])).toBe(false)
    expect(usaDosFases([{ signo: '<=', lado_derecho: '4' }, { signo: '=', lado_derecho: '1' }])).toBe(true)
    expect(usaDosFases([{ signo: '>=', lado_derecho: '-2' }])).toBe(false)
    expect(usaDosFases([{ signo: '<=', lado_derecho: '-2' }])).toBe(true)
  })
})
