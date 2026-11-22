import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Privacidad } from '@/pages/Privacidad'

describe('Privacidad', () => {
  it('dice qué se mide y que no hay cookies', () => {
    render(<Privacidad />)

    expect(screen.getByRole('heading', { level: 1, name: 'Privacidad' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Qué se mide' })).toBeInTheDocument()
    expect(screen.getByText(/No hay cookies/)).toBeInTheDocument()
  })

  it('avisa de que el enlace compartido sí guarda el problema', () => {
    render(<Privacidad />)

    expect(screen.getByText(/Compartir enlace/)).toBeInTheDocument()
    expect(screen.getByText(/El Historial está solo en tu navegador/)).toBeInTheDocument()
  })

  it('dice que no se vende ni se usa para publicidad', () => {
    render(<Privacidad />)

    expect(screen.getByText(/No se vende/)).toBeInTheDocument()
  })

  it('enlaza el repositorio para preguntar', () => {
    render(<Privacidad />)

    expect(screen.getByRole('link', { name: 'el repositorio del proyecto' })).toHaveAttribute(
      'href',
      'https://github.com/Angel17jc/MetodoSimplexCalculadora',
    )
  })
})
