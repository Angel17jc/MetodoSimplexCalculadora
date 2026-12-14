import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { rutas } from '@/router.tsx'

/** El menú principal: el pie repite sus enlaces en «Explorar». */
function menu() {
  return within(screen.getByRole('navigation', { name: 'Principal' }))
}

function renderizarEn(ruta: string) {
  const router = createMemoryRouter(rutas, { initialEntries: [ruta] })
  const clienteConsultas = new QueryClient({ defaultOptions: { queries: { retry: false } } })

  render(
    <QueryClientProvider client={clienteConsultas}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}

describe('navegación', () => {
  beforeEach(() => {
    // Una respuesta nueva por llamada (el cuerpo solo se puede leer una vez): la calculadora
    // pide /health y también /ejemplos para sus atajos.
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => {
        const cuerpo = String(url).endsWith('/ejemplos') ? [] : { estado: 'ok' }
        return Promise.resolve(new Response(JSON.stringify(cuerpo), { status: 200 }))
      }),
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('redirige la raíz a la calculadora', async () => {
    renderizarEn('/')

    expect(await screen.findByRole('heading', { name: '¿Qué quieres resolver hoy?' })).toBeInTheDocument()
  })

  it('cambia de página desde el menú y marca el enlace activo', async () => {
    renderizarEn('/calculadora')

    await userEvent.click(menu().getByRole('link', { name: 'Ejemplos' }))

    expect(await screen.findByRole('heading', { name: 'Ejemplos' })).toBeInTheDocument()
    expect(menu().getByRole('link', { name: 'Ejemplos' })).toHaveAttribute('aria-current', 'page')
  })

  it('lleva a la última solución desde el menú', async () => {
    renderizarEn('/calculadora')

    await userEvent.click(menu().getByRole('link', { name: 'Solución' }))

    expect(await screen.findByRole('heading', { name: 'Solución' })).toBeInTheDocument()
    expect(menu().getByRole('link', { name: 'Solución' })).toHaveAttribute('aria-current', 'page')
  })

  it('muestra el logo de la Uleam y la carrera en el encabezado', async () => {
    renderizarEn('/calculadora')
    await screen.findByRole('heading', { name: '¿Qué quieres resolver hoy?' })

    const [encabezado] = screen.getAllByRole('banner')
    expect(
      within(encabezado).getByRole('img', { name: 'Universidad Laica Eloy Alfaro de Manabí' }),
    ).toHaveAttribute('src', '/uleam.png')
    expect(encabezado).toHaveTextContent('Ingeniería de Software · Uleam')
  })

  it('muestra el estado de la API en el pie de página', async () => {
    renderizarEn('/calculadora')

    expect(await screen.findByText('API conectada')).toBeInTheDocument()
  })

  it('muestra los autores en el pie de página', async () => {
    renderizarEn('/calculadora')

    expect(
      await screen.findByRole('link', { name: /Angel Josué Conforme Anchundia/ }),
    ).toHaveAttribute('href', 'https://github.com/Angel17jc')
    expect(screen.getByRole('link', { name: /Luis Antonio Medranda Flores/ })).toHaveAttribute(
      'href',
      'https://github.com/AntonioMedranda10',
    )
    expect(screen.getByRole('link', { name: /Yeiker Alexander López Pachay/ })).toHaveAttribute(
      'href',
      'https://github.com/YeikerLopez',
    )
  })

  it('repite los enlaces del menú en el pie', async () => {
    renderizarEn('/calculadora')
    await screen.findByRole('heading', { name: '¿Qué quieres resolver hoy?' })

    const explorar = within(screen.getByRole('navigation', { name: 'Explorar' }))
    expect(explorar.getAllByRole('link').map((enlace) => enlace.textContent)).toEqual([
      'Calculadora',
      'Solución',
      'Ejemplos',
      'Historial',
      'Nosotros',
    ])
    expect(explorar.getByRole('link', { name: 'Ejemplos' })).toHaveAttribute('href', '/ejemplos')
  })

  it('enlaza la página de privacidad desde el pie', async () => {
    renderizarEn('/calculadora')
    await screen.findByRole('heading', { name: '¿Qué quieres resolver hoy?' })

    const pie = screen.getByRole('contentinfo')
    expect(within(pie).getByRole('link', { name: 'Privacidad' })).toHaveAttribute(
      'href',
      '/privacidad',
    )
  })

  it('muestra la universidad y su logo en el pie', async () => {
    renderizarEn('/calculadora')
    await screen.findByRole('heading', { name: '¿Qué quieres resolver hoy?' })

    const pie = screen.getByRole('contentinfo')
    expect(pie).toHaveTextContent('Universidad Laica Eloy Alfaro de Manabí')
    expect(pie).toHaveTextContent('Gestión de Proyectos de Software')
    expect(pie).toHaveTextContent('Proyecto estudiantil sin fines de lucro, con fines educativos')
    expect(pie).not.toHaveTextContent('relación oficial')
    expect(pie).toHaveTextContent('Manta · Manabí · Ecuador')
    expect(pie).toHaveTextContent('DocenteIng. Carlos Eduardo Anchundia Betancourt')
    expect(screen.getAllByRole('img', { name: 'Universidad Laica Eloy Alfaro de Manabí' })).toHaveLength(1)
  })

  it('pone el título de la pestaña en cada pantalla', async () => {
    renderizarEn('/calculadora')
    await screen.findByRole('heading', { name: '¿Qué quieres resolver hoy?' })
    expect(document.title).toBe('Calculadora · Simplex Paso a Paso')

    await userEvent.click(menu().getByRole('link', { name: 'Historial' }))

    await screen.findByRole('heading', { name: 'Historial' })
    expect(document.title).toBe('Historial · Simplex Paso a Paso')
  })

  it('muestra una página para direcciones que no existen', async () => {
    renderizarEn('/no-existe')

    expect(
      await screen.findByRole('heading', { name: 'Página no encontrada' }),
    ).toBeInTheDocument()
  })
})
