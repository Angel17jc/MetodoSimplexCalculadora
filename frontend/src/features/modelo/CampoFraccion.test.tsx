import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'

import { CampoFraccion } from '@/features/modelo/CampoFraccion'
import {
  esFraccionValida,
  MENSAJE_FRACCION,
  mostrarFraccion,
  sePuedeEscribir,
} from '@/features/modelo/fraccion'

function CampoConEstado({ inicial = '' }: { inicial?: string }) {
  const [valor, setValor] = useState(inicial)
  return <CampoFraccion value={valor} onChange={setValor} etiqueta="Coeficiente de X1" />
}

describe('esFraccionValida', () => {
  it.each(['', '  ', '3', '-2', '+4', '0.5', '0,5', '.5', '3/4', '-25/2'])(
    'acepta "%s"',
    (texto) => {
      expect(esFraccionValida(texto)).toBe(true)
    },
  )

  it.each(['abc', '1,5,2', '3/0', '3/-4', '1/2/3', '--1', '2x'])('rechaza "%s"', (texto) => {
    expect(esFraccionValida(texto)).toBe(false)
  })
})

describe('sePuedeEscribir', () => {
  it.each(['', '-', '3', '3.', '3,', '3/', '0.5', '25/2', '+4', '.5'])(
    'deja escribir "%s"',
    (texto) => {
      expect(sePuedeEscribir(texto)).toBe(true)
    },
  )

  it.each(['a', '2x', '1e5', '3-4', '--1', '1/2/3', '1,5,2', ' 3'])(
    'no deja escribir "%s"',
    (texto) => {
      expect(sePuedeEscribir(texto)).toBe(false)
    },
  )
})

describe('mostrarFraccion', () => {
  it('usa el signo menos tipográfico', () => {
    expect(mostrarFraccion('-25/2')).toBe('−25/2')
    expect(mostrarFraccion('36')).toBe('36')
  })
})

describe('CampoFraccion', () => {
  it('muestra 0 como texto de ayuda cuando está vacío', () => {
    render(<CampoConEstado />)

    const campo = screen.getByRole('textbox', { name: 'Coeficiente de X1' })
    expect(campo).toHaveAttribute('placeholder', '0')
    expect(campo).toHaveAttribute('aria-invalid', 'false')
  })

  it('acepta fracciones mientras se escriben', async () => {
    render(<CampoConEstado />)
    const campo = screen.getByRole('textbox', { name: 'Coeficiente de X1' })

    await userEvent.type(campo, '25/2')

    expect(campo).toHaveValue('25/2')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('marca la celda y explica el formato si el valor no es un número', async () => {
    render(<CampoConEstado />)
    const campo = screen.getByRole('textbox', { name: 'Coeficiente de X1' })

    await userEvent.type(campo, '3/0')

    expect(campo).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('alert')).toHaveTextContent(MENSAJE_FRACCION)
    expect(campo).toHaveAccessibleDescription(MENSAJE_FRACCION)
  })

  it('no deja escribir letras', async () => {
    render(<CampoConEstado />)
    const campo = screen.getByRole('textbox', { name: 'Coeficiente de X1' })

    await userEvent.type(campo, '2x+abc')

    expect(campo).toHaveValue('2')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('deja escribir una fracción o un decimal paso a paso', async () => {
    render(<CampoConEstado />)
    const campo = screen.getByRole('textbox', { name: 'Coeficiente de X1' })

    await userEvent.type(campo, '-3')
    expect(campo).toHaveValue('-3')

    await userEvent.clear(campo)
    await userEvent.type(campo, '0,5')
    expect(campo).toHaveValue('0,5')

    await userEvent.clear(campo)
    await userEvent.type(campo, '25/2')
    expect(campo).toHaveValue('25/2')
  })

  it('quita el error cuando se corrige', async () => {
    render(<CampoConEstado inicial="abc" />)
    const campo = screen.getByRole('textbox', { name: 'Coeficiente de X1' })

    await userEvent.clear(campo)
    await userEvent.type(campo, '-3')

    expect(campo).toHaveAttribute('aria-invalid', 'false')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
