import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router'

import { Confirmacion } from '@/components/Confirmacion'
import { AtajosEjemplos } from '@/features/modelo/AtajosEjemplos'
import { EditorModelo } from '@/features/modelo/EditorModelo'
import { ImportarArchivo } from '@/features/modelo/ImportarArchivo'
import { mensajeError } from '@/features/modelo/mensajeError'
import { aProblema, type ModeloFormulario, tamanoDe } from '@/features/modelo/modelo'
import { PasoTamano } from '@/features/modelo/PasoTamano'
import { api } from '@/lib/api/cliente'
import { registrar } from '@/lib/historial'
import { useTitulo } from '@/lib/titulo'
import { useModelo } from '@/stores/modelo'

export function Calculadora() {
  useTitulo('Calculadora')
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
    <section className="mx-auto flex max-w-[880px] flex-col gap-[18px] pt-6">
      <header className="flex flex-col items-center gap-2.5 pb-1 text-center">
        <h1 className="text-[32px] leading-tight font-extrabold sm:text-[40px]">
          ¿Qué quieres resolver hoy?
        </h1>
        <p className="max-w-[560px] text-[17px] text-cuerpo">
          Escribe tu modelo y te explicamos cada operación del método simplex, una por una.
        </p>
        <AtajosEjemplos />
        <ImportarArchivo />
      </header>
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
    </section>
  )
}
