import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { CompartirEnlace } from '@/features/solucion/CompartirEnlace'
import type { Problema } from '@/lib/api/cliente'

const PROBLEMA: Problema = {
  objetivo: 'max',
  coef_objetivo: ['3', '5'],
  restricciones: [{ coeficientes: ['1', '0'], signo: '<=', lado_derecho: '4' }],
}

const GUARDADO = {
  slug: 'k7Qm2bXp',
  titulo: 'Max 3x1 + 5x2',
  creado_en: '2026-10-07T12:00:00Z',
  problema: PROBLEMA,
  solucion: {
    version_formato: 1,
    problema: PROBLEMA,
    clasificacion: { tipo: 'normal', motivo: 'Solo ≤' },
    estado: 'optimo',
    pasos: [],
    resultado: { variables: { x1: '2' }, holguras: {}, z: '36' },
  },
}

let copiados: string[] = []

function responderCon(datos: unknown, estado = 200) {
  return new Response(JSON.stringify(datos), {
    status: estado,
    headers: { 'content-type': 'application/json' },
  })
}

/** Primero responde /health y después /problemas. */
function apiCon(hayBaseDeDatos: boolean, alGuardar?: Response) {
  return vi.fn(async (ruta: string) =>
    ruta.endsWith('/health')
      ? responderCon({ estado: 'ok', base_de_datos: hayBaseDeDatos })
      : (alGuardar ?? responderCon(GUARDADO, 201)),
  )
}

function renderizar() {
  const consultas = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  render(
    <QueryClientProvider client={consultas}>
      <CompartirEnlace problema={PROBLEMA} className="" />
    </QueryClientProvider>,
  )
}

describe('compartir enlace', () => {
  beforeEach(() => {
    copiados = []
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (texto: string) => void copiados.push(texto) },
      configurable: true,
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('no aparece si el servidor no tiene base de datos', async () => {
    vi.stubGlobal('fetch', apiCon(false))
    renderizar()

    await new Promise((listo) => setTimeout(listo, 0))
    expect(screen.queryByRole('button', { name: 'Compartir enlace' })).not.toBeInTheDocument()
  })

  it('guarda el problema, muestra el enlace y lo copia', async () => {
    vi.stubGlobal('fetch', apiCon(true))
    renderizar()

    await userEvent.click(await screen.findByRole('button', { name: 'Compartir enlace' }))

    const enlace = await screen.findByLabelText('Enlace para compartir')
    expect(enlace).toHaveValue(`${window.location.origin}/solucion/k7Qm2bXp`)
    expect(copiados).toEqual([`${window.location.origin}/solucion/k7Qm2bXp`])
    expect(screen.getByText('Copiado')).toBeInTheDocument()
  })

  it('avisa si no se pudo guardar', async () => {
    const error = responderCon({ detail: 'No hay base de datos configurada' }, 503)
    vi.stubGlobal('fetch', apiCon(true, error))
    renderizar()

    await userEvent.click(await screen.findByRole('button', { name: 'Compartir enlace' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No hay base de datos configurada')
  })
})
