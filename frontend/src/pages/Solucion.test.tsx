import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { agruparPasos } from '@/features/solucion/agrupar'
import type { Paso, RespuestaResolver, TablaSimplex } from '@/lib/api/cliente'
import { limpiarHistorial, registrar } from '@/lib/historial'
import { Solucion } from '@/pages/Solucion'
import { useModelo } from '@/stores/modelo'
import { MS_POR_PASO, usePasoAPaso } from '@/stores/pasoAPaso'
import { useVista } from '@/stores/vista'

const TABLA: TablaSimplex = {
  columnas: ['x1', 'H1'],
  cj: ['1', '0'],
  base: ['H1'],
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
  paso(3, 1, 'Sale H1'),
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
  resultado: { variables: { x1: '4' }, holguras: { H1: '0' }, z: '4' },
}

/** Lista de pasos que controla el botón de un grupo plegado (`aria-controls`). */
function contenidoDe(boton: HTMLElement): HTMLElement {
  const id = boton.getAttribute('aria-controls')
  return document.getElementById(id ?? '')!
}

/** Título del panel del paso actual (el registro también tiene encabezados). */
function tituloDelPaso() {
  return within(screen.getByRole('article')).getByRole('heading')
}

function renderizar() {
  const router = createMemoryRouter([{ path: '/solucion', element: <Solucion /> }], {
    initialEntries: ['/solucion'],
  })
  // Los botones de exportar usan TanStack Query, igual que en la app.
  const consultas = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
  render(
    <QueryClientProvider client={consultas}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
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

  it('pone la fase en el título de cada grupo con Dos Fases', () => {
    const conFase = (p: Paso, fase: 1 | 2 | null): Paso => ({ ...p, fase })
    const pasos = [
      conFase(paso(0, null, 'Modelo original', false), null),
      conFase(paso(1, 0, 'Tabla inicial de la Fase 1'), 1),
      conFase(paso(2, 1, 'Entra x2'), 1),
      conFase(paso(3, null, 'Prueba de optimalidad'), 1),
      conFase(paso(4, null, 'Fin de la Fase 1'), 1),
      conFase(paso(5, 0, 'Inicio de la Fase 2'), 2),
      conFase(paso(6, 1, 'Entra H2'), 2),
      conFase(paso(7, null, 'Lectura del resultado'), 2),
    ]

    expect(agruparPasos(pasos).map((grupo) => [grupo.titulo, grupo.pasos.length])).toEqual([
      ['Planteamiento', 1],
      ['Fase 1 · Tabla inicial', 1],
      ['Fase 1 · Iteración 1', 1],
      ['Fase 1 · Conclusión', 2],
      ['Fase 2 · Tabla inicial', 1],
      ['Fase 2 · Iteración 1', 1],
      ['Resultado', 1],
    ])
  })
})

describe('Solución', () => {
  beforeEach(() => {
    useModelo.setState({ respuesta: null })
    useVista.setState({ decimales: false })
    limpiarHistorial()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('invita a ir a la calculadora si no hay nada resuelto', () => {
    renderizar()

    expect(screen.getByText(/Todavía no hay un problema resuelto/)).toBeInTheDocument()
  })

  it('ofrece volver a abrir el último problema del historial al recargar', async () => {
    registrar(RESPUESTA)
    const respuestaJson = () =>
      new Response(JSON.stringify(RESPUESTA), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    const peticion = vi.fn<typeof fetch>().mockImplementation(() => Promise.resolve(respuestaJson()))
    vi.stubGlobal('fetch', peticion)
    renderizar()

    await userEvent.click(screen.getByRole('button', { name: 'Volver a abrir «Max x1»' }))

    expect(
      await screen.findByRole('region', { name: 'Resumen de la solución' }),
    ).toHaveTextContent('Z = 4')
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

  it('escribe el modelo en una línea y lleva Exportar PDF en el resumen', () => {
    useModelo.setState({ respuesta: RESPUESTA })
    renderizar()

    const resumen = screen.getByRole('region', { name: 'Resumen de la solución' })
    expect(resumen).toHaveTextContent('Max Z = x₁ · x₁ ≤ 4')
    expect(within(resumen).getByRole('button', { name: 'Exportar PDF' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Exportar JSON' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Editar modelo' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
  })

  it('edita el modelo desde la solución y lo vuelve a resolver', async () => {
    const corregida: RespuestaResolver = {
      ...RESPUESTA,
      problema: {
        ...RESPUESTA.problema,
        restricciones: [{ coeficientes: ['1'], signo: '<=', lado_derecho: '6' }],
      },
      resultado: { variables: { x1: '6' }, holguras: { H1: '0' }, z: '6' },
    }
    const peticion = vi.fn((url: string) => {
      const cuerpo = String(url).endsWith('/resolver') ? corregida : { estado: 'ok' }
      return Promise.resolve(new Response(JSON.stringify(cuerpo), { status: 200 }))
    })
    vi.stubGlobal('fetch', peticion)
    useModelo.getState().cargarProblema(RESPUESTA.problema)
    useModelo.setState({ respuesta: RESPUESTA })
    renderizar()
    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }))

    await userEvent.click(screen.getByRole('button', { name: 'Editar modelo' }))
    const panel = screen.getByRole('region', { name: 'Edita tu modelo' })
    const ladoDerecho = within(panel).getByLabelText('Lado derecho de la restricción 1')
    expect(ladoDerecho).toHaveValue('4')
    await userEvent.clear(ladoDerecho)
    await userEvent.type(ladoDerecho, '6')
    await userEvent.click(
      within(panel).getByRole('button', { name: 'Volver a resolver paso a paso' }),
    )

    expect(await screen.findByRole('status')).toHaveTextContent('Solución actualizada')
    expect(screen.queryByRole('region', { name: 'Edita tu modelo' })).not.toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Resumen de la solución' })).toHaveTextContent(
      'Z = 6',
    )
    expect(screen.getByText('Paso 1 de 5')).toBeInTheDocument()
    const llamada = peticion.mock.calls.find(([url]) => String(url).endsWith('/resolver'))
    expect(llamada).toBeDefined()
  })

  it('sin óptimo dice «Sin solución óptima» en lugar de Z', () => {
    useModelo.setState({ respuesta: { ...RESPUESTA, estado: 'infactible', resultado: null } })
    renderizar()

    const resumen = screen.getByRole('region', { name: 'Resumen de la solución' })
    expect(resumen).toHaveTextContent('Estado: Infactible')
    expect(resumen).toHaveTextContent('Sin solución óptima')
    expect(resumen).not.toHaveTextContent('Z = 4')
  })

  it('muestra todos los pasos agrupados, cada uno con su tabla', async () => {
    useModelo.setState({ respuesta: RESPUESTA })
    renderizar()
    await userEvent.click(screen.getByRole('button', { name: 'Ver todo' }))

    expect(
      screen.getAllByRole('heading', { level: 2 }).map((titulo) => titulo.textContent),
    ).toEqual(['Planteamiento', 'Tabla inicial', 'Iteración 1', 'Resultado'])
    expect(screen.getAllByRole('article')).toHaveLength(5)
    expect(screen.getAllByRole('table', { name: /Tabla del paso/ })).toHaveLength(4)
    const ultimo = screen.getAllByRole('article').at(-1)!
    expect(within(ultimo).getByText('Paso 5 de 5 · Prueba de optimalidad')).toBeInTheDocument()
  })

  it('empieza en el modo paso a paso con el primer paso', () => {
    usePasoAPaso.setState({ indice: 3, total: 9 })
    useModelo.setState({ respuesta: RESPUESTA })
    renderizar()

    expect(screen.getByRole('button', { name: 'Paso a paso' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getAllByRole('article')).toHaveLength(1)
    expect(screen.getByRole('heading', { name: 'Modelo original' })).toBeInTheDocument()
    expect(screen.getByText('Paso 1 de 5')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Inicio' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled()
    expect(screen.queryByRole('table', { name: /Tabla del paso/ })).not.toBeInTheDocument()
  })

  it('avanza, retrocede y vuelve al inicio con los controles', async () => {
    useModelo.setState({ respuesta: RESPUESTA })
    renderizar()
    const siguiente = screen.getByRole('button', { name: 'Siguiente' })

    await userEvent.click(siguiente)
    await userEvent.click(siguiente)
    expect(tituloDelPaso()).toHaveTextContent('Entra x1')
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Iteración 1')
    expect(screen.getByRole('table', { name: 'Tabla del paso 3' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Anterior' }))
    expect(tituloDelPaso()).toHaveTextContent('Tabla inicial')

    await userEvent.click(siguiente)
    await userEvent.click(siguiente)
    await userEvent.click(siguiente)
    expect(screen.getByText('Paso 5 de 5')).toBeInTheDocument()
    expect(siguiente).toBeDisabled()

    await userEvent.click(screen.getByRole('button', { name: 'Inicio' }))
    expect(screen.getByText('Paso 1 de 5')).toBeInTheDocument()
  })

  describe('reproducción automática', () => {
    beforeEach(() => {
      vi.useFakeTimers()
    })
    afterEach(() => {
      vi.useRealTimers()
    })

    function esperar(ms: number) {
      act(() => {
        vi.advanceTimersByTime(ms)
      })
    }

    it('avanza sola, se detiene en el último paso y respeta la velocidad', () => {
      useModelo.setState({ respuesta: RESPUESTA })
      renderizar()

      fireEvent.change(screen.getByRole('combobox', { name: 'Velocidad' }), {
        target: { value: '2' },
      })
      fireEvent.click(screen.getByRole('button', { name: 'Reproducir' }))
      expect(screen.getByRole('button', { name: 'Pausar' })).toBeInTheDocument()

      esperar(MS_POR_PASO / 2)
      expect(screen.getByText('Paso 2 de 5')).toBeInTheDocument()

      for (let i = 0; i < 10; i++) esperar(MS_POR_PASO)
      expect(screen.getByText('Paso 5 de 5')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Reproducir' })).toBeInTheDocument()
    })

    it('se puede pausar', () => {
      useModelo.setState({ respuesta: RESPUESTA })
      renderizar()

      fireEvent.click(screen.getByRole('button', { name: 'Reproducir' }))
      fireEvent.click(screen.getByRole('button', { name: 'Pausar' }))
      esperar(MS_POR_PASO * 3)

      expect(screen.getByText('Paso 1 de 5')).toBeInTheDocument()
    })
  })

  it('avanza y retrocede con las flechas del teclado', async () => {
    useModelo.setState({ respuesta: RESPUESTA })
    renderizar()

    await userEvent.keyboard('{ArrowRight}{ArrowRight}')
    expect(screen.getByText('Paso 3 de 5')).toBeInTheDocument()
    await userEvent.keyboard('{ArrowLeft}')
    expect(screen.getByText('Paso 2 de 5')).toBeInTheDocument()
  })

  it('las flechas no mueven el paso mientras se usa el selector de velocidad', async () => {
    useModelo.setState({ respuesta: RESPUESTA })
    renderizar()

    screen.getByRole('combobox', { name: 'Velocidad' }).focus()
    await userEvent.keyboard('{ArrowRight}')

    expect(screen.getByText('Paso 1 de 5')).toBeInTheDocument()
  })

  it('muestra el registro de la iteración y permite volver a un paso', async () => {
    useModelo.setState({ respuesta: RESPUESTA })
    renderizar()
    const saltar = screen.getByRole('button', { name: 'Siguiente iteración' })
    await userEvent.click(saltar)
    await userEvent.click(saltar)
    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }))

    const registro = screen.getByRole('region', { name: 'Registro de Iteración 1' })
    const lineas = within(registro).getAllByRole('button')
    expect(lineas.map((linea) => linea.textContent)).toEqual(['✓Entra x1', '2Sale H1'])
    expect(lineas[1]).toHaveAttribute('aria-current', 'step')

    await userEvent.click(lineas[0])
    expect(screen.getByText('Paso 3 de 5')).toBeInTheDocument()
  })

  it('pliega los otros grupos y deja abierto solo el actual', async () => {
    useModelo.setState({ respuesta: RESPUESTA })
    renderizar()
    const saltar = screen.getByRole('button', { name: 'Siguiente iteración' })
    await userEvent.click(saltar)
    await userEvent.click(saltar)

    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Iteración 1')
    // Solo los del acordeón: «Editar modelo» también lleva aria-expanded.
    const plegados = within(screen.getByRole('region', { name: 'Paso a paso' })).getAllByRole(
      'button',
      { expanded: false },
    )
    expect(plegados.map((boton) => boton.textContent)).toEqual([
      'Planteamiento(1 paso)',
      'Tabla inicial(1 paso)',
      'Resultado(1 paso)',
    ])

    await userEvent.click(plegados[0])
    await userEvent.click(screen.getByRole('button', { name: '1. Modelo original' }))
    expect(screen.getByText('Paso 1 de 5')).toBeInTheDocument()
  })

  it('al abrir un grupo plegado cierra el que estaba abierto', async () => {
    useModelo.setState({ respuesta: RESPUESTA })
    renderizar()
    const saltar = screen.getByRole('button', { name: 'Siguiente iteración' })
    await userEvent.click(saltar)
    await userEvent.click(saltar)
    // Anclado al principio: «2. Tabla inicial» es el paso dentro del grupo, no el grupo.
    const planteamiento = screen.getByRole('button', { name: /^Planteamiento/ })
    const tablaInicial = screen.getByRole('button', { name: /^Tabla inicial/ })

    await userEvent.click(planteamiento)
    expect(planteamiento).toHaveAttribute('aria-expanded', 'true')
    expect(contenidoDe(planteamiento)).not.toHaveAttribute('inert')

    await userEvent.click(tablaInicial)

    expect(tablaInicial).toHaveAttribute('aria-expanded', 'true')
    expect(planteamiento).toHaveAttribute('aria-expanded', 'false')
    expect(contenidoDe(planteamiento)).toHaveAttribute('inert')

    // Pulsar el que ya está abierto lo cierra.
    await userEvent.click(tablaInicial)
    expect(tablaInicial).toHaveAttribute('aria-expanded', 'false')
  })

  it('al cambiar de iteración cierra el grupo que estaba abierto', async () => {
    useModelo.setState({ respuesta: RESPUESTA })
    renderizar()
    const saltar = screen.getByRole('button', { name: 'Siguiente iteración' })
    await userEvent.click(saltar)
    await userEvent.click(saltar)
    await userEvent.click(screen.getByRole('button', { name: /^Planteamiento/ }))

    await userEvent.click(screen.getByRole('button', { name: 'Inicio' }))

    expect(screen.getByText('Paso 1 de 5')).toBeInTheDocument()
    expect(screen.queryAllByRole('button', { expanded: true })).toHaveLength(0)
  })

  it('el recorrido marca el grupo actual y lleva al primer paso de otro grupo', async () => {
    useModelo.setState({ respuesta: RESPUESTA })
    renderizar()
    const recorrido = screen.getByRole('navigation', { name: 'Recorrido' })
    const chip = (grupo: string) =>
      within(recorrido).getByRole('button', { name: `Ir a ${grupo}` })

    expect(chip('Planteamiento')).toHaveAttribute('aria-current', 'step')
    await userEvent.click(chip('Iteración 1'))

    expect(tituloDelPaso()).toHaveTextContent('Entra x1')
    expect(chip('Iteración 1')).toHaveAttribute('aria-current', 'step')
    expect(chip('Planteamiento')).not.toHaveAttribute('aria-current')
  })

  it('con Dos Fases el recorrido separa los grupos con FASE 1 y FASE 2', async () => {
    const conFase = (p: Paso, fase: 1 | 2 | null): Paso => ({ ...p, fase })
    useModelo.setState({
      respuesta: {
        ...RESPUESTA,
        pasos: [
          conFase(paso(0, null, 'Modelo original', false), null),
          conFase(paso(1, 0, 'Tabla inicial de la Fase 1'), 1),
          conFase(paso(2, 1, 'Entra x2'), 1),
          conFase(paso(3, 0, 'Inicio de la Fase 2'), 2),
          conFase(paso(4, null, 'Lectura del resultado'), 2),
        ],
      },
    })
    renderizar()
    const recorrido = screen.getByRole('navigation', { name: 'Recorrido' })
    const chip = (grupo: string) =>
      within(recorrido).getByRole('button', { name: `Ir a ${grupo}` })

    expect(recorrido).toHaveTextContent(/Fase 1.*Fase 2/)
    await userEvent.click(chip('Fase 2 · Tabla inicial'))
    expect(tituloDelPaso()).toHaveTextContent('Inicio de la Fase 2')
    await userEvent.click(chip('Fase 1 · Tabla inicial'))
    expect(tituloDelPaso()).toHaveTextContent('Tabla inicial de la Fase 1')
  })

  it('sin Dos Fases el recorrido no muestra etiquetas de fase', () => {
    useModelo.setState({ respuesta: RESPUESTA })
    renderizar()

    expect(screen.getByRole('navigation', { name: 'Recorrido' })).not.toHaveTextContent('Fase')
  })

  it('Ver decimales cambia las fracciones por decimales', async () => {
    useModelo.setState({
      respuesta: { ...RESPUESTA, resultado: { variables: { x1: '25/2' }, holguras: {}, z: '1/3' } },
    })
    renderizar()
    const resumen = screen.getByRole('region', { name: 'Resumen de la solución' })
    expect(resumen).toHaveTextContent('Z = 1/3')

    await userEvent.click(screen.getByRole('button', { name: 'Ver decimales' }))

    expect(screen.getByRole('button', { name: 'Ver decimales' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(resumen).toHaveTextContent('Z = 0.3333')
    expect(resumen).toHaveTextContent('x1 = 12.5')
  })

  it('salta al inicio de la siguiente iteración', async () => {
    useModelo.setState({ respuesta: RESPUESTA })
    renderizar()
    const saltar = screen.getByRole('button', { name: 'Siguiente iteración' })

    await userEvent.click(saltar)
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Tabla inicial')
    await userEvent.click(saltar)
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Iteración 1')
    expect(screen.getByText('Paso 3 de 5')).toBeInTheDocument()
    await userEvent.click(saltar)
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Resultado')
    expect(saltar).toBeDisabled()
  })
})
