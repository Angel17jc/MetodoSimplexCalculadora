import type { Descarga } from '@/lib/api/cliente'

/** Pide al navegador que guarde el archivo que devolvió la API. */
export function guardarArchivo({ blob, nombre }: Descarga): void {
  const url = URL.createObjectURL(blob)
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = nombre
  document.body.appendChild(enlace)
  enlace.click()
  enlace.remove()
  URL.revokeObjectURL(url)
}

/** Lee un archivo elegido por el usuario y lo interpreta como JSON. */
export async function leerJson(archivo: File): Promise<unknown> {
  const texto = await archivo.text()
  try {
    return JSON.parse(texto)
  } catch {
    throw new Error('El archivo no es un JSON válido. Usa uno exportado desde esta calculadora.')
  }
}
