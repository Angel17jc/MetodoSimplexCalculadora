import { describe, expect, it } from 'vitest'

import { avisoRestriccion } from '@/features/modelo/modelo'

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
