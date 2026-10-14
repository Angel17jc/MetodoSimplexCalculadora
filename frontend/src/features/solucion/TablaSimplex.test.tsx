import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { TablaSimplex } from '@/features/solucion/TablaSimplex'
import type { TablaSimplex as Tabla } from '@/lib/api/cliente'

/** Caso 3 después de la primera iteración. */
const TABLA: Tabla = {
  columnas: ['x1', 'x2', 'H1', 'H2', 'H3'],
  cj: ['3', '5', '0', '0', '0'],
  base: ['H1', 'x2', 'H3'],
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
    expect(filas()[1]).toHaveTextContent('BaseCbb(X0)x1x2H1H2H3')
    expect(filas()).toHaveLength(6)
  })

  it('escribe los negativos con el signo menos tipográfico', () => {
    render(<TablaSimplex tabla={TABLA} />)

    const filaH3 = within(filas()[4]).getAllByRole('cell')
    expect(filaH3.map((celda) => celda.textContent)).toEqual(['0', '6', '3', '0', '0', '−1', '1'])
  })

  it('termina con la fila Zj − Cj y el valor de Z', () => {
    render(<TablaSimplex tabla={TABLA} />)

    const filaZ = filas()[5]
    expect(within(filaZ).getByRole('rowheader')).toHaveTextContent('Zj − Cj')
    expect(filaZ).toHaveTextContent('30−3005/20')
  })

  it('resalta la columna que entra, la fila que sale y el pivote', () => {
    render(
      <TablaSimplex
        tabla={TABLA}
        resaltar={{ columnas: ['x1'], filas: ['H3'], celdas: [['H3', 'x1']] }}
      />,
    )

    const filaH3 = within(filas()[4]).getAllByRole('cell')
    expect(filaH3[2]).toHaveAttribute('data-resaltado', 'pivote')
    expect(filaH3[2]).toHaveTextContent('3 (pivote)')
    expect(filaH3[1]).toHaveAttribute('data-resaltado', 'fila')
    expect(within(filas()[2]).getAllByRole('cell')[2]).toHaveAttribute('data-resaltado', 'columna')
    expect(within(filas()[5]).getAllByRole('cell')[2]).toHaveAttribute('data-resaltado', 'columna')
    expect(screen.getByRole('columnheader', { name: 'x1' })).toHaveAttribute(
      'data-resaltado',
      'columna',
    )
  })

  it('resalta la fila Z y el lado derecho', () => {
    render(<TablaSimplex tabla={TABLA} resaltar={{ filas: ['Z'], columnas: ['b'] }} />)

    const filaZ = within(filas()[5]).getAllByRole('cell')
    expect(filaZ[1]).toHaveAttribute('data-resaltado', 'cruce')
    expect(filaZ[2]).toHaveAttribute('data-resaltado', 'fila')
    expect(within(filas()[2]).getAllByRole('cell')[1]).toHaveAttribute('data-resaltado', 'columna')
  })

  it('no resalta nada si el paso no lo pide', () => {
    const { container } = render(<TablaSimplex tabla={TABLA} />)

    expect(container.querySelectorAll('[data-resaltado]')).toHaveLength(0)
  })
})

/** Caso 3 antes de la primera operación de fila. */
const TABLA_CAMBIOS: Tabla = {
  columnas: ['x1', 'x2', 'H1', 'H2'],
  cj: ['3', '5', '0', '0'],
  base: ['H1', 'H2'],
  cb: ['0', '0'],
  b: ['4', '12'],
  matriz: [
    ['1', '0', '1', '0'],
    ['0', '2', '0', '1'],
  ],
  nombre_objetivo: 'Z',
  fila_z: ['-3', '-5', '0', '0'],
  valor_z: '0',
}

describe('TablaSimplex: celdas que cambian', () => {
  it('marca solo los valores distintos de la tabla anterior', () => {
    const nueva = {
      ...TABLA_CAMBIOS,
      b: ['4', '6'],
      matriz: [
        ['1', '0', '1', '0'],
        ['0', '1', '0', '1/2'],
      ],
    }
    render(<TablaSimplex tabla={nueva} anterior={TABLA_CAMBIOS} />)

    const cambiadas = document.querySelectorAll('[data-cambio]')
    expect([...cambiadas].map((celda) => celda.textContent)).toEqual(['6', '1', '1/2'])
  })

  it('sin tabla anterior no marca nada', () => {
    render(<TablaSimplex tabla={TABLA_CAMBIOS} />)

    expect(document.querySelectorAll('[data-cambio]')).toHaveLength(0)
  })
})
