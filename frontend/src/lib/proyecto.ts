/**
 * Quiénes hacen el proyecto y para qué. Lo usan el encabezado, el pie, la vista de impresión y
 * la página Nosotros.
 */

export const UNIVERSIDAD = 'Universidad Laica Eloy Alfaro de Manabí'
export const UNIVERSIDAD_CORTA = 'Uleam'
export const CIUDAD = 'Manta · Manabí · Ecuador'
export const ASIGNATURA = 'Gestión de Proyectos de Software'
export const CARRERA = 'Ingeniería de Software'
export const PERIODO = '2026 (2)'
export const DOCENTE = 'Ing. Carlos Eduardo Anchundia Betancourt'

export interface Autor {
  /** Nombre corto, el del pie de página. */
  nombre: string
  /** Nombre completo, el de la página Nosotros. */
  nombreCompleto: string
  /** Usuario de GitHub; es el mismo que firma los commits. */
  usuario: string
  rol: string
  /** Qué hizo, en una o dos frases; se ve al voltear su tarjeta en Nosotros. */
  aporte: string
  temas: string[]
}

export const AUTORES: Autor[] = [
  {
    nombre: 'Angel Conforme Anchundia',
    nombreCompleto: 'Angel Josué Conforme Anchundia',
    usuario: 'Angel17jc',
    rol: 'Arquitectura y despliegue',
    aporte:
      'Armó la estructura del proyecto y la integración continua, la exportación a PDF, la ' +
      'publicación en línea y la identidad de la Uleam en la app.',
    temas: ['Arquitectura', 'CI', 'PDF', 'Vercel'],
  },
  {
    nombre: 'Antonio Medranda Flores',
    nombreCompleto: 'Luis Antonio Medranda Flores',
    usuario: 'AntonioMedranda10',
    rol: 'Líder del proyecto',
    aporte:
      'Coordinó al equipo, programó el motor de Dos Fases y los textos que explican cada paso, ' +
      'y dirigió el rediseño de la interfaz.',
    temas: ['Dos Fases', 'Explicador', 'Rediseño'],
  },
  {
    nombre: 'Yeiker López Pachay',
    nombreCompleto: 'Yeiker Alexander López Pachay',
    usuario: 'Yeiker-Lopez',
    rol: 'Motor simplex y frontend',
    aporte:
      'Programó el motor del simplex normal, la tabla simplex y la primera versión de la ' +
      'calculadora.',
    temas: ['Simplex normal', 'Tabla', 'React'],
  },
]

/** Aviso de que el proyecto no persigue dinero. Va en Nosotros y, en corto, en el pie. */
export const SIN_LUCRO = {
  titulo: 'Sin fines de lucro',
  texto:
    `Esta calculadora es un trabajo estudiantil de la asignatura ${ASIGNATURA} de la ` +
    `${UNIVERSIDAD_CORTA}. Su propósito es educativo: mostrar cómo se resuelve el método ` +
    'simplex, operación por operación. Puede usarla cualquier estudiante o docente que la ' +
    'necesite, de esta universidad o de otra.',
  puntos: [
    'Uso académico libre y gratuito',
    'Sin publicidad ni cobros',
    'No pide ni vende datos personales',
  ],
  /** La línea del pie, en una sola frase. */
  corto: 'Proyecto estudiantil sin fines de lucro, con fines educativos',
}

export function perfilDeGitHub(usuario: string): string {
  return `https://github.com/${usuario}`
}
