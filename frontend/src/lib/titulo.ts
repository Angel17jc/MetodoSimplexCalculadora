import { useEffect } from 'react'

const NOMBRE = 'Simplex Paso a Paso'

/**
 * Pone el título de la pestaña: «Solución · Simplex Paso a Paso».
 *
 * Sirve para distinguir las pestañas, para el historial del navegador y para el encabezado
 * que el navegador imprime en cada hoja.
 */
export function useTitulo(seccion: string | undefined): void {
  useEffect(() => {
    document.title = seccion ? `${seccion} · ${NOMBRE}` : NOMBRE
    return () => {
      document.title = NOMBRE
    }
  }, [seccion])
}
