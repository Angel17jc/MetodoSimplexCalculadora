import { describe, expect, it } from 'vitest'

import { mensajeError } from '@/features/modelo/mensajeError'
import { ErrorApi } from '@/lib/api/cliente'

describe('mensajeError', () => {
  it('avisa cuando la API tardó demasiado, sin hablar de encender el backend', () => {
    const expirado = new DOMException('signal timed out', 'TimeoutError')

    const mensaje = mensajeError(expirado)

    expect(mensaje).toContain('tardó demasiado')
    expect(mensaje).toContain('conexión')
    expect(mensaje).not.toContain('backend')
  })

  it('explica el 422 de validación sin el prefijo de Pydantic', () => {
    const invalido = new ErrorApi(422, [{ loc: ['body'], msg: 'Value error, no uses más de 9 cifras' }])

    expect(mensajeError(invalido)).toBe('El modelo no es válido: no uses más de 9 cifras.')
  })

  it('cae en el aviso de conexión con cualquier otro fallo', () => {
    expect(mensajeError(new TypeError('Failed to fetch'))).toContain('No se pudo conectar')
  })
})
