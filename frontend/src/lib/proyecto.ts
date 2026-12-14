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
  /** Dos nombres y dos apellidos. Es el que va en el pie, en Nosotros y en el PDF. */
  nombreCompleto: string
  /** Usuario de GitHub; es el mismo que firma los commits. */
  usuario: string
  rol: string
  /** Su trabajo en una frase; se lee en el frente de la tarjeta. */
  resumen: string
  /** Todo lo que hizo, punto por punto; se ve al voltear su tarjeta en Nosotros. */
  aportes: string[]
  temas: string[]
}

export const AUTORES: Autor[] = [
  {
    nombreCompleto: 'Angel Josué Conforme Anchundia',
    usuario: 'Angel17jc',
    rol: 'Arquitectura y despliegue',
    resumen: 'Levantó el proyecto, la API, la exportación y la publicación en línea.',
    aportes: [
      'Escribió el plan del proyecto y armó el repositorio: flujo de ramas, convención de ' +
        'commits, Docker Compose y los tres flujos de integración continua.',
      'El esqueleto del backend en FastAPI: configuración, esquemas de la API, el tipo Fracción ' +
        'y el contrato OpenAPI del que salen los tipos del frontend.',
      'El esqueleto del frontend: Vite, Tailwind, rutas, layout y el cliente de la API.',
      'La base de datos opcional y compartir un problema por enlace.',
      'Exportar e importar el archivo .simplex.json.',
      'El PDF completo: tablas con el pivote marcado, logo de la facultad, «Página X de N» y el ' +
        'cuadro de créditos.',
      'La página Ejemplos, el historial del navegador y la vista de impresión.',
      'La identidad de la Uleam en el encabezado, el pie y el PDF.',
      'Los cambios que pidió el profesor en la tabla: Base antes que Cb, b(X₀) y las holguras con H.',
      'Las validaciones en los dos lados: nada de letras, nada de modelos en cero y hasta 9 cifras.',
      'La publicación en Vercel con base de datos en Neon.',
      'La documentación: README, guía para continuar, manual de uso y registro de avance.',
    ],
    temas: ['Arquitectura', 'CI', 'PDF', 'Vercel'],
  },
  {
    nombreCompleto: 'Luis Antonio Medranda Flores',
    usuario: 'AntonioMedranda10',
    rol: 'Líder del proyecto',
    resumen: 'Coordinó al equipo, programó Dos Fases y dirigió el rediseño de la interfaz.',
    aportes: [
      'Coordinó al equipo y el plan de trabajo, y escribió la guía para continuar.',
      'El método de Dos Fases: Fase 1 con Max W = −ΣA, salida de las artificiales y paso a la ' +
        'Fase 2 con los Cj originales.',
      'La detección de infactibilidad y las restricciones redundantes.',
      'Los casos difíciles: artificiales básicas en cero, solución degenerada y ciclos, que ' +
        'resuelve con la regla de Bland.',
      'Los textos que explican la Fase 1, la transición a la Fase 2 y cada caso especial.',
      'Los controles del paso a paso: inicio, anterior, siguiente, salto de iteración, ' +
        'reproducción automática y las teclas ← →.',
      'El recorrido de fases, el registro en cascada, el acordeón de iteraciones y Ver decimales.',
      'El rediseño Grafito entero: paleta, tipografía, encabezado, pie, calculadora, tabla y ' +
        'resumen de la solución.',
      'La página Nosotros y los laterales animados de la calculadora.',
      'Editar el modelo desde la solución sin perder lo escrito.',
      'El límite de 6 variables y 6 restricciones, y el aviso de qué restricciones llevan artificial.',
    ],
    temas: ['Dos Fases', 'Explicador', 'Rediseño'],
  },
  {
    nombreCompleto: 'Yeiker Alexander López Pachay',
    usuario: 'YeikerLopez',
    rol: 'Motor simplex y frontend',
    resumen: 'Programó el motor del simplex normal y la primera versión de la calculadora.',
    aportes: [
      'El motor del simplex normal: tabla inicial con Cj, Cb y base, y la fila Z.',
      'La prueba de optimalidad, la variable que entra y la prueba de razón mínima.',
      'Las operaciones de Gauss-Jordan paso a paso: la fila pivote y (−v)·Rp′ + Ri.',
      'La tabla inmutable que guarda una copia en cada operación.',
      'La forma extendida con holguras, la clasificación del problema y los lados derechos ' +
        'negativos.',
      'La detección de problema no acotado y de óptimos múltiples.',
      'La lectura del resultado desde la matriz identidad.',
      'Los textos que explican cada paso del simplex normal.',
      'El formulario de la calculadora y el campo que acepta enteros, decimales y fracciones.',
      'La validación del modelo con Zod y el estado del problema en Zustand.',
      'La tabla simplex en pantalla, con la columna, la fila y el pivote resaltados.',
      'El panel de la operación con KaTeX, la vista Ver todo y las pruebas contra SciPy.',
    ],
    temas: ['Simplex normal', 'Tabla', 'React'],
  },
]

/**
 * A quién escribir por lo que se mide y se guarda. Es quien administra el despliegue.
 *
 * Se enlaza su **perfil** de GitHub, nunca el repositorio: el código no es público.
 */
export const CONTACTO = AUTORES[0]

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

/**
 * «Angel Josué Conforme Anchundia» → «AC»: la inicial del primer nombre y la del primer apellido.
 * Cuenta con que el nombre termina en dos apellidos, como todos los de AUTORES.
 */
export function iniciales(nombreCompleto: string): string {
  const partes = nombreCompleto.split(' ')
  return [partes[0], partes[partes.length - 2]].map((parte) => parte?.[0] ?? '').join('')
}

export function perfilDeGitHub(usuario: string): string {
  return `https://github.com/${usuario}`
}
