import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router'

import { api } from '@/lib/api/cliente'
import { registrar } from '@/lib/historial'
import { useModelo } from '@/stores/modelo'

/**
 * Resuelve un problema ya armado (un ejemplo, por ejemplo), lo deja cargado en la calculadora,
 * lo guarda en el historial y abre la solución.
 */
export function useResolverYMostrar() {
  const navegar = useNavigate()
  const cargarProblema = useModelo((estado) => estado.cargarProblema)
  const guardarRespuesta = useModelo((estado) => estado.guardarRespuesta)

  return useMutation({
    mutationFn: api.resolver,
    onSuccess: (respuesta) => {
      cargarProblema(respuesta.problema)
      guardarRespuesta(respuesta)
      registrar(respuesta)
      navegar('/solucion')
    },
  })
}
