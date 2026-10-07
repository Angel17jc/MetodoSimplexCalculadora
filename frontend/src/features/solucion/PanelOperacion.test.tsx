import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { PanelOperacion } from '@/features/solucion/PanelOperacion'
import type { Paso } from '@/lib/api/cliente'

const RAZON: Paso = {
  indice: 9,
  iteracion: 1,
  tipo: 'prueba_razon',
  titulo: 'Prueba de razón',
  texto: 'Se divide cada b entre el valor de la columna x2.',
  razones: [
    {
      fila: 'S1',
      participa: false,
      calculo: '4 ÷ 0',
      resultado: null,
      motivo: 'división entre 0: no se considera (daría infinito)',
      menor: false,
    },
    { fila: 'S2', participa: true, calculo: '12 ÷ 2', resultado: '6', menor: true },
    { fila: 'S3', participa: true, calculo: '18 ÷ 2', resultado: '9', menor: false },
  ],
}

const OPERACION: Paso = {
  indice: 13,
  iteracion: 1,
  tipo: 'operacion_fila',
  titulo: 'Operación en R3',
  texto: 'R3 tiene 2 en la columna x2.',
  latex: "R_{3}' = -2\\,R_{2}' + R_{3}",
  operacion: {
    fila: "R3'",
    latex: "R_{3}' = -2\\,R_{2}' + R_{3}",
    antes: ['3', '2', '0', '0', '1', '18'],
    suma: ['0', '-2', '0', '-1', '0', '-12'],
    despues: ['3', '0', '0', '-1', '1', '6'],
  },
}

describe('PanelOperacion', () => {
  it('muestra el número de paso, el tipo y el título', () => {
    render(<PanelOperacion paso={RAZON} total={29} />)

    expect(screen.getByText('Paso 10 de 29 · Prueba de razón')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Prueba de razón' })).toBeInTheDocument()
  })

  it('escribe una línea por fila en la prueba de razón y marca la menor', () => {
    render(<PanelOperacion paso={RAZON} />)

    const lineas = screen.getAllByRole('listitem').map((linea) => linea.textContent)
    expect(lineas).toEqual([
      'S1: 4 ÷ 0 → división entre 0: no se considera (daría infinito)',
      'S2: 12 ÷ 2 = 6 ← menor',
      'S3: 18 ÷ 2 = 9',
    ])
  })

  it('dibuja la fórmula con KaTeX', () => {
    const { container } = render(<PanelOperacion paso={OPERACION} />)

    expect(container.querySelector('.katex-display')).not.toBeNull()
  })

  it('muestra la operación valor por valor: antes, suma y después', () => {
    render(<PanelOperacion paso={OPERACION} />)

    const tabla = screen.getByRole('table', { name: "Operación R3'" })
    const filas = within(tabla).getAllByRole('row')
    expect(filas.map((fila) => fila.textContent)).toEqual([
      'antes3200118',
      'suma0−20−10−12',
      'después300−116',
    ])
  })
})
