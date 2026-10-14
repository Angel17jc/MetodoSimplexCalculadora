import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { BotonExportar } from '@/features/solucion/BotonesExportar'
import type { Problema } from '@/lib/api/cliente'

const PROBLEMA: Problema = {
  objetivo: 'max',
  coef_objetivo: ['3', '5'],
  restricciones: [{ coeficientes: ['1', '0'], signo: '<=', lado_derecho: '4' }],
}

let descargados: string[] = []

function renderizar() {
  const consultas = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
  render(
    <QueryClientProvider client={consultas}>
      <BotonExportar problema={PROBLEMA} formato="json" className="" />
      <BotonExportar problema={PROBLEMA} formato="pdf" className="" />
    </QueryClientProvider>,
  )
}

function respuestaConArchivo(nombre: string) {
  return new Response(new Blob(['contenido']), {
    status: 200,
    headers: { 'content-disposition': `attachment; filename="${nombre}"` },
  })
}

describe('botones de exportar', () => {
  beforeEach(() => {
    descargados = []
    URL.createObjectURL = vi.fn(() => 'blob:prueba')
    URL.revokeObjectURL = vi.fn()
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      descargados.push(this.download)
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('descarga el JSON con el nombre que sugiere la API', async () => {
    const peticion = vi.fn().mockResolvedValue(respuestaConArchivo('max-3x1-5x2.simplex.json'))
    vi.stubGlobal('fetch', peticion)
    renderizar()

    await userEvent.click(screen.getByRole('button', { name: 'Exportar JSON' }))

    await waitFor(() => expect(descargados).toEqual(['max-3x1-5x2.simplex.json']))
    expect(peticion).toHaveBeenCalledWith(
      '/api/v1/exportar/json',
      expect.objectContaining({ method: 'POST' }),
    )
    expect(JSON.parse(peticion.mock.calls[0][1].body)).toEqual({ problema: PROBLEMA })
  })

  it('descarga el PDF', async () => {
    const peticion = vi.fn().mockResolvedValue(respuestaConArchivo('max-3x1-5x2.pdf'))
    vi.stubGlobal('fetch', peticion)
    renderizar()

    await userEvent.click(screen.getByRole('button', { name: 'Exportar PDF' }))

    await waitFor(() => expect(descargados).toEqual(['max-3x1-5x2.pdf']))
    expect(peticion.mock.calls[0][0]).toBe('/api/v1/exportar/pdf')
  })

  it('avisa cuando la API falla', async () => {
    const error = new Response(JSON.stringify({ detail: 'No se pudo generar el PDF' }), {
      status: 500,
      headers: { 'content-type': 'application/json' },
    })
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(error))
    renderizar()

    await userEvent.click(screen.getByRole('button', { name: 'Exportar PDF' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo generar el PDF')
    expect(descargados).toEqual([])
  })
})
