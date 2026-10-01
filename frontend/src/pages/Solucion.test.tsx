import { render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'

import { agruparPasos } from '@/features/solucion/agrupar'
import type { Paso, RespuestaResolver, TablaSimplex } from '@/lib/api/cliente'
import { Solucion } from '@/pages/Solucion'
import { useModelo } from '@/stores/modelo'

const TABLA: TablaSimplex = {
  columnas: ['x1', 'S1'],
  cj: ['1', '0'],
  base: ['S1'],
  cb: ['0'],
  b: ['4'],
  matriz: [['1', '1']],
  nombre_objetivo: 'Z',
  fila_z: ['-1', '0'],
  valor_z: '0',
}

function paso(indice: number, iteracion: number | null, titulo: string, conTabla = true): Paso {
  return {
    indice,
    iteracion,
    tipo: 'prueba_optimalidad',
    titulo,
    texto: `Texto de ${titulo}`,
    tabla: conTabla ? TABLA : null,
  }
}

const PASOS = [
  paso(0, null, 'Modelo original', false),
  paso(1, 0, 'Tabla inicial'),
  paso(2, 1, 'Entra x1'),
  paso(3, 1, 'Sale S1'),
  paso(4, null, 'Lectura del resultado'),
]

const RESPUESTA: RespuestaResolver = {
  version_formato: 1,
  problema: {
    objetivo: 'max',
    coef_objetivo: ['1'],
    restricciones: [{ coeficientes: ['1'], signo: '<=', lado_derecho: '4' }],
  },
  clasificacion: { tipo: 'normal', motivo: 'Solo restricciones ≤' },
  estado: 'optimo',
  pasos: PASOS,
  resultado: { variables: { x1: '4' }, holguras: { S1: '0' }, z: '4' },
}

function renderizar() {
  const router = createMemoryRouter([{ path: '/solucion', element: <Solucion /> }], {
    initialEntries: ['/solucion'],
  })
  render(<RouterProvider router={router} />)
}

describe('agruparPasos', () => {
  it('separa planteamiento, tabla inicial, iteraciones y resultado', () => {
    const grupos = agruparPasos(PASOS)

    expect(grupos.map((grupo) => [grupo.titulo, grupo.pasos.length])).toEqual([
      ['Planteamiento', 1],
      ['Tabla inicial', 1],
      ['Iteración 1', 2],
      ['Resultado', 1],
    ])
  })
})

describe('Solución', () => {
  beforeEach(() => {
    useModelo.setState({ respuesta: null })
  })

  it('invita a ir a la calculadora si no hay nada resuelto', () => {
    renderizar()

    expect(screen.getByText(/Todavía no hay un problema resuelto/)).toBeInTheDocument()
  })

  it('muestra el resumen con el estado, Z y los valores', () => {
    useModelo.setState({ respuesta: RESPUESTA })
    renderizar()

    const resumen = screen.getByRole('region', { name: 'Resumen de la solución' })
    expect(resumen).toHaveTextContent('Maximizar · Simplex normal')
    expect(resumen).toHaveTextContent('Estado: Óptimo')
    expect(resumen).toHaveTextContent('Z = 4')
    expect(resumen).toHaveTextContent('x1 = 4')
  })

  it('muestra todos los pasos agrupados, cada uno con su tabla', () => {
    useModelo.setState({ respuesta: RESPUESTA })
    renderizar()

    expect(
      screen.getAllByRole('heading', { level: 2 }).map((titulo) => titulo.textContent),
    ).toEqual(['Planteamiento', 'Tabla inicial', 'Iteración 1', 'Resultado'])
    expect(screen.getAllByRole('article')).toHaveLength(5)
    expect(screen.getAllByRole('table', { name: /Tabla del paso/ })).toHaveLength(4)
    const ultimo = screen.getAllByRole('article').at(-1)!
    expect(within(ultimo).getByText('Paso 5 de 5 · Prueba de optimalidad')).toBeInTheDocument()
  })
})
