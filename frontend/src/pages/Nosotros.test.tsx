import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { AUTORES } from '@/lib/proyecto'
import { Nosotros } from '@/pages/Nosotros'

describe('Nosotros', () => {
  it('presenta al equipo con su rol, sus temas y su GitHub', () => {
    render(<Nosotros />)

    expect(screen.getByRole('heading', { level: 1, name: 'Nosotros' })).toBeInTheDocument()
    expect(document.title).toBe('Nosotros · Simplex Paso a Paso')
    const lider = screen.getByRole('article', { name: 'Luis Antonio Medranda Flores' })
    expect(lider).toHaveTextContent('Líder del proyecto')
    expect(lider).toHaveTextContent('Coordinó al equipo')
    expect(within(lider).getByRole('list', { name: 'Temas' })).toHaveTextContent('Dos Fases')
    expect(within(lider).getByRole('link', { name: /AntonioMedranda10/ })).toHaveAttribute(
      'href',
      'https://github.com/AntonioMedranda10',
    )
    expect(
      screen.getByRole('article', { name: 'Angel Josué Conforme Anchundia' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('article', { name: 'Yeiker Alexander López Pachay' }),
    ).toBeInTheDocument()
  })

  it('enumera en el reverso todo lo que hizo cada integrante', async () => {
    render(<Nosotros />)
    const yeiker = AUTORES[2]
    const reverso = screen.getByRole('article', { name: `Aporte de ${yeiker.nombreCompleto}` })

    const lista = within(reverso).getByRole('list', { name: `Lo que hizo ${yeiker.nombreCompleto}` })

    expect(within(lista).getAllByRole('listitem')).toHaveLength(yeiker.aportes.length)
    expect(lista).toHaveTextContent('Gauss-Jordan')
    expect(lista).toHaveTextContent('la fila Z')
  })

  it('atribuye el plan del proyecto a quien lo escribió', () => {
    render(<Nosotros />)
    const [angel, antonio] = AUTORES
    const listaDe = (nombre: string) =>
      screen.getByRole('list', { name: `Lo que hizo ${nombre}` })

    expect(listaDe(angel.nombreCompleto)).toHaveTextContent('Escribió el plan del proyecto')
    expect(listaDe(antonio.nombreCompleto)).not.toHaveTextContent('escribió el plan')
  })

  it('voltea la tarjeta para mostrar el aporte y la vuelve a girar', async () => {
    render(<Nosotros />)
    const frente = screen.getByRole('article', { name: 'Yeiker Alexander López Pachay' })
    const reverso = screen.getByRole('article', { name: 'Aporte de Yeiker Alexander López Pachay' })
    expect(reverso).toHaveAttribute('inert')

    await userEvent.click(within(frente).getByRole('button', { name: 'Ver aporte' }))

    expect(frente).toHaveAttribute('inert')
    expect(reverso).not.toHaveAttribute('inert')
    expect(reverso).toHaveTextContent('motor del simplex normal')

    await userEvent.click(within(reverso).getByRole('button', { name: 'Volver' }))

    expect(frente).not.toHaveAttribute('inert')
    expect(reverso).toHaveAttribute('inert')
  })

  it('avisa que es un proyecto estudiantil sin fines de lucro', () => {
    render(<Nosotros />)

    const aviso = screen.getByRole('region', { name: 'Proyecto académico' })

    expect(aviso).toHaveTextContent('Sin fines de lucro')
    expect(aviso).toHaveTextContent('Gestión de Proyectos de Software')
    expect(aviso).toHaveTextContent('de esta universidad o de otra')
    expect(within(aviso).getByText('Uso académico libre y gratuito')).toBeInTheDocument()
    expect(within(aviso).getByText('Sin publicidad ni cobros')).toBeInTheDocument()
    expect(within(aviso).getByText('No pide ni vende datos personales')).toBeInTheDocument()
  })

  it('nombra al docente y a la universidad', () => {
    render(<Nosotros />)

    expect(screen.getByRole('region', { name: 'Docente' })).toHaveTextContent(
      'Ing. Carlos Eduardo Anchundia Betancourt',
    )
    expect(
      screen.getByRole('region', { name: 'Universidad Laica Eloy Alfaro de Manabí' }),
    ).toHaveTextContent('Manta · Manabí · Ecuador · 2026 (2)')
  })
})
