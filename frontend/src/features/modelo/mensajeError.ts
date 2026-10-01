import { ErrorApi } from '@/lib/api/cliente'

interface ErrorValidacion {
  loc: (string | number)[]
  msg: string
}

/** Texto para el usuario a partir del error de /resolver. */
export function mensajeError(error: unknown): string {
  if (!(error instanceof ErrorApi)) {
    return 'No se pudo conectar con la API. Revisa que el backend esté encendido.'
  }
  if (error.estado === 422 && Array.isArray(error.detalle)) {
    const primero = error.detalle[0] as ErrorValidacion | undefined
    return `El modelo no es válido: ${primero?.msg ?? 'revisa los datos'}.`
  }
  return error.message
}
