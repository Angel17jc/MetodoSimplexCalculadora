import type { Problema, RespuestaResolver } from '@/lib/api/cliente'

const CLAVE = 'simplex:historial'
const MAXIMO = 20

export interface EntradaHistorial {
  id: string
  titulo: string
  objetivo: Problema['objetivo']
  estado: RespuestaResolver['estado']
  /** Valor óptimo; null si el problema es infactible o no acotado. */
  z: string | null
  /** Fecha en formato ISO. */
  fecha: string
  problema: Problema
}

/** Título a partir de la función objetivo: «Max 10x1 + 15x2», igual que en el backend. */
export function tituloDe(problema: Problema): string {
  const partes: string[] = []
  problema.coef_objetivo.forEach((coeficiente, indice) => {
    if (coeficiente === '' || Number(coeficiente) === 0) return
    const negativo = coeficiente.trim().startsWith('-') || coeficiente.trim().startsWith('−')
    const valor = coeficiente.replace(/^[-−]\s*/, '')
    const signo = negativo ? (partes.length ? ' − ' : '− ') : partes.length ? ' + ' : ''
    partes.push(`${signo}${valor === '1' ? '' : valor}x${indice + 1}`)
  })
  const objetivo = problema.objetivo === 'max' ? 'Max' : 'Min'
  return `${objetivo} ${partes.join('') || '0'}`
}

function leerCrudo(): EntradaHistorial[] {
  try {
    const guardado = window.localStorage.getItem(CLAVE)
    const entradas: unknown = guardado ? JSON.parse(guardado) : []
    return Array.isArray(entradas) ? (entradas as EntradaHistorial[]) : []
  } catch {
    // Navegador sin almacenamiento o datos corruptos: el historial se ignora.
    return []
  }
}

function guardar(entradas: EntradaHistorial[]): EntradaHistorial[] {
  try {
    window.localStorage.setItem(CLAVE, JSON.stringify(entradas))
  } catch {
    // Sin espacio o en modo privado: no se guarda, pero la app sigue funcionando.
  }
  return entradas
}

export function leerHistorial(): EntradaHistorial[] {
  return leerCrudo()
}

/** Agrega el problema resuelto al principio; si ya estaba, lo sube en vez de repetirlo. */
export function registrar(respuesta: RespuestaResolver, ahora = new Date()): EntradaHistorial[] {
  const problema = respuesta.problema
  const entrada: EntradaHistorial = {
    id: `${ahora.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    titulo: tituloDe(problema),
    objetivo: problema.objetivo,
    estado: respuesta.estado,
    z: respuesta.resultado?.z ?? null,
    fecha: ahora.toISOString(),
    problema,
  }
  const iguales = JSON.stringify(problema)
  const anteriores = leerCrudo().filter((otra) => JSON.stringify(otra.problema) !== iguales)
  return guardar([entrada, ...anteriores].slice(0, MAXIMO))
}

export function quitar(id: string): EntradaHistorial[] {
  return guardar(leerCrudo().filter((entrada) => entrada.id !== id))
}

export function limpiarHistorial(): EntradaHistorial[] {
  return guardar([])
}
