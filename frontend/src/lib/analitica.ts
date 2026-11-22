import type { BeforeSend } from '@vercel/analytics/react'

/** Un enlace compartido: `/solucion/` seguido del identificador del problema guardado. */
const ENLACE_COMPARTIDO = /^\/solucion\/[^/]+/

/** Lo que se cuenta en su lugar, para que todos los enlaces compartidos sumen en la misma fila. */
const SIN_IDENTIFICADOR = '/solucion/[enlace]'

/**
 * Quita el identificador del enlace compartido antes de contar la visita.
 *
 * `/solucion/xbvZmdiZTEw` abre el problema que alguien guardó: ese identificador es la llave de
 * esa solución y no tiene por qué salir del navegador ni quedar escrito en un panel. Se cambia
 * por `/solucion/[enlace]`, así se sigue sabiendo cuánto se usa compartir sin registrar qué se
 * compartió. El resto de direcciones viaja tal cual: son páginas fijas y no dicen nada de nadie.
 */
export function enmascararRuta(url: string): string {
  let direccion: URL
  try {
    direccion = new URL(url)
  } catch {
    // Si no se puede leer, no se inventa nada: se devuelve igual y que lo descarte Vercel.
    return url
  }

  if (!ENLACE_COMPARTIDO.test(direccion.pathname)) return url

  direccion.pathname = SIN_IDENTIFICADOR
  return direccion.toString()
}

/** Último paso antes de que la visita salga del navegador: pasa por aquí o no se envía. */
export const antesDeEnviar: BeforeSend = (evento) => ({
  ...evento,
  url: enmascararRuta(evento.url),
})
