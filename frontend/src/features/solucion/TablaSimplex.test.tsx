import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { TablaSimplex } from '@/features/solucion/TablaSimplex'
import type { TablaSimplex as Tabla } from '@/lib/api/cliente'

/** Caso 3 después de la primera iteración. */
const TABLA: Tabla = {
  columnas: ['x1', 'x2', 'S1', 'S2', 'S3'],
  cj: ['3', '5', '0', '0', '0'],
  base: ['S1', 'x2', 'S3'],
  cb: ['0', '5', '0'],
  b: ['4', '6', '6'],
  matriz: [
    ['1', '0', '1', '0', '0'],
    ['0', '1', '0', '1/2', '0'],
    ['3', '0', '0', '-1', '1'],
  ],
  nombre_objetivo: 'Z',
  fila_z: ['-3', '0', '0', '5/2', '0'],
  valor_z: '30',
}

function filas() {
  return screen.getAllByRole('row')
}

describe('TablaSimplex', () => {
  it('muestra Cj, los encabezados y una fila por variable básica', () => {
    render(<TablaSimplex tabla={TABLA} titulo="Tabla de prueba" />)

    expect(screen.getByRole('table', { name: 'Tabla de prueba' })).toBeInTheDocument()
    expect(filas()[0]).toHaveTextContent('Cj →35000')
    expect(filas()[1]).toHaveTextContent('CbBasebx1x2S1S2S3')
    expect(filas()).toHaveLength(6)
  })

  it('escribe los negativos con el signo menos tipográfico', () => {
    render(<TablaSimplex tabla={TABLA} />)

    const filaS3 = within(filas()[4]).getAllByRole('cell')
    expect(filaS3.map((celda) => celda.textContent)).toEqual(['0', '6', '3', '0', '0', '−1', '1'])
  })

  it('termina con la fila Zj − Cj y el valor de Z', () => {
    render(<TablaSimplex tabla={TABLA} />)

    const filaZ = filas()[5]
    expect(within(filaZ).getByRole('rowheader')).toHaveTextContent('Zj − Cj')
    expect(filaZ).toHaveTextContent('30−3005/20')
  })
})
