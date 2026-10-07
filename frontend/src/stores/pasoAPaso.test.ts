import { beforeEach, describe, expect, it } from 'vitest'

import { usePasoAPaso } from '@/stores/pasoAPaso'

describe('usePasoAPaso', () => {
  beforeEach(() => {
    usePasoAPaso.getState().reiniciar(5)
  })

  it('empieza en el primer paso', () => {
    expect(usePasoAPaso.getState()).toMatchObject({ indice: 0, total: 5 })
  })

  it('avanza y retrocede sin salirse de los pasos', () => {
    const { siguiente, anterior } = usePasoAPaso.getState()

    anterior()
    expect(usePasoAPaso.getState().indice).toBe(0)

    for (let i = 0; i < 10; i++) siguiente()
    expect(usePasoAPaso.getState().indice).toBe(4)

    anterior()
    expect(usePasoAPaso.getState().indice).toBe(3)
  })

  it('salta a un paso y vuelve al inicio', () => {
    const { irA, inicio } = usePasoAPaso.getState()

    irA(2)
    expect(usePasoAPaso.getState().indice).toBe(2)
    irA(99)
    expect(usePasoAPaso.getState().indice).toBe(4)
    inicio()
    expect(usePasoAPaso.getState().indice).toBe(0)
  })

  it('reiniciar vuelve al primer paso con el nuevo total', () => {
    usePasoAPaso.getState().irA(3)

    usePasoAPaso.getState().reiniciar(2)

    expect(usePasoAPaso.getState()).toMatchObject({ indice: 0, total: 2 })
  })
})
