import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router'

import { EditorModelo } from '@/features/modelo/EditorModelo'
import { ImportarArchivo } from '@/features/modelo/ImportarArchivo'
import { mensajeError } from '@/features/modelo/mensajeError'
import { aProblema, type ModeloFormulario, tamanoDe } from '@/features/modelo/modelo'
import { PasoObjetivo } from '@/features/modelo/PasoObjetivo'
import { PasoTamano } from '@/features/modelo/PasoTamano'
import { api } from '@/lib/api/cliente'
import { registrar } from '@/lib/historial'
import { useTitulo } from '@/lib/titulo'
import { useModelo } from '@/stores/modelo'

export function Calculadora() {
  useTitulo('Calculadora')
  const {
    objetivo,
    modelo,
    version,
    generar,
    cambiarObjetivo,
    actualizarModelo,
    limpiarTodo,
    guardarRespuesta,
  } = useModelo()
  const navegar = useNavigate()
  const resolucion = useMutation({
    mutationFn: api.resolver,
    onSuccess: (respuesta) => {
      guardarRespuesta(respuesta)
      registrar(respuesta)
      navegar('/solucion')
    },
  })

  function limpiar() {
    if (modelo && !window.confirm('¿Reiniciar todo el modelo?')) return
    resolucion.reset()
    limpiarTodo()
  }

  function resolver(datos: ModeloFormulario) {
    actualizarModelo(datos)
    resolucion.mutate(aProblema(objetivo, datos))
  }

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-semibold">Calculadora</h1>
      <ImportarArchivo />
      <PasoTamano
        key={`tamano-${version}`}
        tamano={modelo && tamanoDe(modelo)}
        onGenerar={generar}
        onLimpiar={limpiar}
      />
      {modelo && (
        <>
          <PasoObjetivo objetivo={objetivo} onCambiar={cambiarObjetivo} />
          <EditorModelo
            key={version}
            modeloInicial={modelo}
            onCambio={actualizarModelo}
            onResolver={resolver}
            resolviendo={resolucion.isPending}
          />
        </>
      )}
      {resolucion.isError && (
        <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-4 text-red-700">
          {mensajeError(resolucion.error)}
        </p>
      )}
    </section>
  )
}
