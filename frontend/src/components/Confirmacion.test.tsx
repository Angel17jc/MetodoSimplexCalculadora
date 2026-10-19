import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { Confirmacion } from '@/components/Confirmacion'

function renderizar(abierto = true) {
  const onConfirmar = vi.fn()
  const onCancelar = vi.fn()
  render(
    <Confirmacion
      abierto={abierto}
      titulo="¿Borrar todo?"
      detalle="Esto no se puede deshacer."
      textoConfirmar="Borrar"
      onConfirmar={onConfirmar}
      onCancelar={onCancelar}
    />,
  )
  return { onConfirmar, onCancelar }
}

describe('Confirmación', () => {
  it('no muestra nada mientras está cerrada', () => {
    renderizar(false)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('muestra el título y el detalle, y empieza con el foco en confirmar', () => {
    renderizar()

    const aviso = screen.getByRole('dialog', { name: '¿Borrar todo?' })
    expect(aviso).toHaveAttribute('aria-modal', 'true')
    expect(aviso).toHaveTextContent('Esto no se puede deshacer.')
    expect(screen.getByRole('button', { name: 'Borrar' })).toHaveFocus()
  })

  it('avisa al confirmar y al cancelar', async () => {
    const { onConfirmar, onCancelar } = renderizar()

    await userEvent.click(screen.getByRole('button', { name: 'Borrar' }))
    expect(onConfirmar).toHaveBeenCalledOnce()

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(onCancelar).toHaveBeenCalledOnce()
  })

  it('cancela con la tecla Esc', async () => {
    const { onCancelar } = renderizar()

    await userEvent.keyboard('{Escape}')

    expect(onCancelar).toHaveBeenCalledOnce()
  })

  it('el tabulador no se sale de la tarjeta', async () => {
    renderizar()
    const confirmar = screen.getByRole('button', { name: 'Borrar' })
    const cancelar = screen.getByRole('button', { name: 'Cancelar' })

    await userEvent.tab()
    expect(cancelar).toHaveFocus()

    await userEvent.tab()
    expect(confirmar).toHaveFocus()

    await userEvent.tab({ shift: true })
    expect(cancelar).toHaveFocus()
  })
})
