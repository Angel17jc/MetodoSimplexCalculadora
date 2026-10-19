import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router'

import { Confirmacion } from '@/components/Confirmacion'
import { AtajosEjemplos } from '@/features/modelo/AtajosEjemplos'
import { EditorModelo } from '@/features/modelo/EditorModelo'
import { ImportarArchivo } from '@/features/modelo/ImportarArchivo'
import { CaminoVertices } from '@/features/modelo/laterales/CaminoVertices'
import { ComoSeUsa } from '@/features/modelo/laterales/ComoSeUsa'
import { TarjetasConceptos } from '@/features/modelo/laterales/TarjetasConceptos'
import { mensajeError } from '@/features/modelo/mensajeError'
import { aProblema, type ModeloFormulario, tamanoDe } from '@/features/modelo/modelo'
import { PasoTamano } from '@/features/modelo/PasoTamano'
import { BOTON_SECUNDARIO } from '@/features/modelo/Recuadro'
import { api } from '@/lib/api/cliente'
import { registrar } from '@/lib/historial'
import { useTitulo } from '@/lib/titulo'
import { useModelo } from '@/stores/modelo'

export function Calculadora() {
  useTitulo('Calculadora')
  const [confirmarReinicio, setConfirmarReinicio] = useState(false)
  const [animacionPausada, setAnimacionPausada] = useState(false)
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
    // Desde 1360 px la calculadora se abre a tres columnas y ocupa más que el ancho normal del
    // contenido (1240 px) para que quepan los laterales: «Cómo se usa» a la izquierda; el cubo y
    // los conceptos a la derecha. En pantallas más angostas los laterales no se muestran.
    <div
      data-pausado={animacionPausada}
      className="pt-6 min-[1360px]:mx-[calc((100%-min(1376px,100vw-64px))/2)] min-[1360px]:grid min-[1360px]:grid-cols-[minmax(0,1fr)_minmax(0,820px)_minmax(0,1fr)] min-[1360px]:items-start min-[1360px]:gap-8"
    >
      <aside aria-label="Ayuda" className="mt-[220px] hidden min-[1360px]:block">
        <ComoSeUsa />
      </aside>

      <section className="mx-auto flex w-full max-w-[880px] flex-col gap-[18px]">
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

      <aside
        aria-label="Cómo avanza el método"
        className="mt-[200px] hidden flex-col gap-8 min-[1360px]:flex"
      >
        <CaminoVertices />
        <TarjetasConceptos />
        <button
          type="button"
          aria-pressed={animacionPausada}
          onClick={() => setAnimacionPausada(!animacionPausada)}
          className={`${BOTON_SECUNDARIO} self-start text-sm`}
        >
          {animacionPausada ? 'Reanudar animaciones' : 'Pausar animaciones'}
        </button>
      </aside>
    </div>
  )
}
