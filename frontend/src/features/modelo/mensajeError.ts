import { ErrorApi } from '@/lib/api/cliente'

interface ErrorValidacion {
  loc: (string | number)[]
  msg: string
}

/** Texto para el usuario a partir del error de /resolver. */
export function mensajeError(error: unknown): string {
  if (error instanceof DOMException && error.name === 'TimeoutError') {
    return 'La API tardó demasiado en responder. Revisa tu conexión y vuelve a intentarlo.'
  }
  if (!(error instanceof ErrorApi)) {
    return 'No se pudo conectar con la API. Revisa que el backend esté encendido.'
  }
  if (error.estado === 422 && Array.isArray(error.detalle)) {
    const primero = error.detalle[0] as ErrorValidacion | undefined
    // Pydantic antepone «Value error, » al mensaje de sus validadores; sobra en pantalla.
    const motivo = primero?.msg?.replace(/^Value error, /, '') ?? 'revisa los datos'
    return `El modelo no es válido: ${motivo}.`
  }
  return error.message
}
