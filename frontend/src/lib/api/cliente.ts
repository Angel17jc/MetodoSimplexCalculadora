import type { components } from '@/lib/api/esquema'

export type Problema = components['schemas']['Problema']
export type RespuestaResolver = components['schemas']['RespuestaResolver']
export type EstadoServicio = components['schemas']['EstadoServicio']
export type ProblemaGuardado = components['schemas']['ProblemaGuardado']
export type Ejemplo = components['schemas']['Ejemplo']
export type Paso = components['schemas']['Paso']
export type TablaSimplex = components['schemas']['TablaSimplex']
export type Resaltado = components['schemas']['Resaltado']

// En desarrollo Vite reenvía /api al backend; en producción lo hace Nginx.
const URL_BASE: string = import.meta.env.VITE_API_URL || '/api/v1'

/**
 * Tiempo máximo de espera. Sin él, una red que acepta la conexión y no responde —lo normal en el
 * wifi de un aula— deja el botón en «Resolviendo…» para siempre y obliga a recargar perdiendo el
 * modelo escrito. Veinte segundos son de sobra: el peor caso medido en producción son 8.
 */
const ESPERA_MAXIMA_MS = 20_000

export class ErrorApi extends Error {
  readonly estado: number
  readonly detalle: unknown

  constructor(estado: number, detalle: unknown) {
    super(typeof detalle === 'string' ? detalle : `La API respondió con el error ${estado}`)
    this.name = 'ErrorApi'
    this.estado = estado
    this.detalle = detalle
  }
}

async function solicitar<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  const respuesta = await fetch(`${URL_BASE}${ruta}`, {
    signal: AbortSignal.timeout(ESPERA_MAXIMA_MS),
    ...opciones,
    headers: { 'Content-Type': 'application/json', ...opciones.headers },
  })

  if (!respuesta.ok) {
    const cuerpo = await respuesta.json().catch(() => null)
    throw new ErrorApi(respuesta.status, cuerpo?.detail ?? cuerpo)
  }

  return (await respuesta.json()) as T
}

/** Archivo que el navegador va a guardar, con el nombre que sugiere el backend. */
export interface Descarga {
  blob: Blob
  nombre: string
}

export function nombreSugerido(cabecera: string | null, porDefecto: string): string {
  return cabecera?.match(/filename="([^"]+)"/)?.[1] ?? porDefecto
}

async function descargar(ruta: string, cuerpo: unknown, porDefecto: string): Promise<Descarga> {
  const respuesta = await fetch(`${URL_BASE}${ruta}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo),
    signal: AbortSignal.timeout(ESPERA_MAXIMA_MS),
  })

  if (!respuesta.ok) {
    const error = await respuesta.json().catch(() => null)
    throw new ErrorApi(respuesta.status, error?.detail ?? error)
  }

  return {
    blob: await respuesta.blob(),
    nombre: nombreSugerido(respuesta.headers.get('content-disposition'), porDefecto),
  }
}

export const api = {
  health: () => solicitar<EstadoServicio>('/health'),
  guardar: (problema: Problema, titulo?: string) =>
    solicitar<ProblemaGuardado>('/problemas', {
      method: 'POST',
      body: JSON.stringify({ problema, titulo }),
    }),
  abrirGuardado: (slug: string) => solicitar<ProblemaGuardado>(`/problemas/${slug}`),
  ejemplos: () => solicitar<Ejemplo[]>('/ejemplos'),
  resolver: (problema: Problema) =>
    solicitar<RespuestaResolver>('/resolver', {
      method: 'POST',
      body: JSON.stringify(problema),
    }),
  exportarJson: (problema: Problema, titulo?: string) =>
    descargar('/exportar/json', { problema, titulo }, 'problema.simplex.json'),
  exportarPdf: (problema: Problema, titulo?: string) =>
    descargar('/exportar/pdf', { problema, titulo }, 'problema.pdf'),
  importar: (archivo: unknown) =>
    solicitar<RespuestaResolver>('/importar', {
      method: 'POST',
      body: JSON.stringify(archivo),
    }),
}
