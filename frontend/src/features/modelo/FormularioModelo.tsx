import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'

import { Confirmacion } from '@/components/Confirmacion'
import { EditorModelo } from '@/features/modelo/EditorModelo'
import { mensajeError } from '@/features/modelo/mensajeError'
import { aProblema, type ModeloFormulario, tamanoDe } from '@/features/modelo/modelo'
import { PasoTamano } from '@/features/modelo/PasoTamano'
import { api, type RespuestaResolver } from '@/lib/api/cliente'
import { registrar } from '@/lib/historial'
import { useModelo } from '@/stores/modelo'

interface Props {
  /** Qué hacer con la solución nueva: la calculadora abre /solucion; Solución cierra el panel. */
  onResuelto: (respuesta: RespuestaResolver) => void
  /** Texto del botón de resolver; por defecto «Resolver paso a paso». */
  textoResolver?: string
}

/**
 * Tamaño, objetivo, coeficientes, signos y el botón de resolver. Lo usan la calculadora y el
 * panel «Editar modelo» de la solución: los dos leen y escriben el mismo modelo del store, así
 * que lo que se corrige en un lado se ve en el otro.
 */
export function FormularioModelo({ onResuelto, textoResolver }: Props) {
  const [confirmarReinicio, setConfirmarReinicio] = useState(false)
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
  const resolucion = useMutation({
    mutationFn: api.resolver,
    onSuccess: (respuesta) => {
      guardarRespuesta(respuesta)
      registrar(respuesta)
      onResuelto(respuesta)
    },
  })

  function limpiar() {
    if (modelo) {
      setConfirmarReinicio(true)
      return
    }
    reiniciar()
  }

  function reiniciar() {
    setConfirmarReinicio(false)
    resolucion.reset()
    limpiarTodo()
  }

  function resolver(datos: ModeloFormulario) {
    actualizarModelo(datos)
    resolucion.mutate(aProblema(objetivo, datos))
  }

  return (
    <>
      <PasoTamano
        key={`tamano-${version}`}
        tamano={modelo && tamanoDe(modelo)}
        objetivo={objetivo}
        onCambiarObjetivo={cambiarObjetivo}
        onGenerar={generar}
        onLimpiar={limpiar}
      />
      {modelo && (
        <EditorModelo
          key={version}
          modeloInicial={modelo}
          onCambio={actualizarModelo}
          onResolver={resolver}
          resolviendo={resolucion.isPending}
          textoResolver={textoResolver}
        />
      )}
      {resolucion.isError && (
        <p role="alert" className="rounded-[18px] bg-error-suave p-4 font-medium text-error">
          {mensajeError(resolucion.error)}
        </p>
      )}
      <Confirmacion
        abierto={confirmarReinicio}
        titulo="¿Reiniciar todo el modelo?"
        detalle="Se borran el tamaño, el objetivo y los coeficientes que escribiste."
        textoConfirmar="Reiniciar"
        onConfirmar={reiniciar}
        onCancelar={() => setConfirmarReinicio(false)}
      />
    </>
  )
}
