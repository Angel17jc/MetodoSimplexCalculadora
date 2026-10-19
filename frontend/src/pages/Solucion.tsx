import { useMutation, useQuery } from '@tanstack/react-query'
import { Pencil } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'

import { FormularioModelo } from '@/features/modelo/FormularioModelo'
import { mensajeError } from '@/features/modelo/mensajeError'
import { BOTON_PILDORA, BOTON_PRINCIPAL, BOTON_SECUNDARIO } from '@/features/modelo/Recuadro'
import { BotonExportar } from '@/features/solucion/BotonesExportar'
import { CompartirEnlace } from '@/features/solucion/CompartirEnlace'
import { ResumenSolucion } from '@/features/solucion/ResumenSolucion'
import { api } from '@/lib/api/cliente'
import { leerHistorial, tituloDe } from '@/lib/historial'
import { useTitulo } from '@/lib/titulo'
import { VistaCompleta } from '@/features/solucion/VistaCompleta'
import { VistaPasoAPaso } from '@/features/solucion/VistaPasoAPaso'
import { useModelo } from '@/stores/modelo'
import { usePasoAPaso } from '@/stores/pasoAPaso'
import { useVista } from '@/stores/vista'

type Modo = 'paso' | 'todo'

const MODOS: { valor: Modo; etiqueta: string }[] = [
  { valor: 'paso', etiqueta: 'Paso a paso' },
  { valor: 'todo', etiqueta: 'Ver todo' },
]

export function Solucion() {
  const { slug } = useParams()
  const respuesta = useModelo((estado) => estado.respuesta)
  const cargarProblema = useModelo((estado) => estado.cargarProblema)
  const guardarRespuesta = useModelo((estado) => estado.guardarRespuesta)
  const reiniciar = usePasoAPaso((estado) => estado.reiniciar)
  const [modo, setModo] = useState<Modo>('paso')
  // Panel «Editar modelo»: corregir algo y volver a resolver sin salir de la solución.
  const [editando, setEditando] = useState(false)
  const [actualizada, setActualizada] = useState(false)
  const panelEdicion = useRef<HTMLElement>(null)
  const { decimales, alternarDecimales } = useVista()
  useTitulo(respuesta ? tituloDe(respuesta.problema) : 'Solución')

  // Con /solucion/:slug se abre un problema que alguien compartió.
  const compartido = useQuery({
    queryKey: ['problema', slug],
    queryFn: () => api.abrirGuardado(slug ?? ''),
    enabled: Boolean(slug),
  })

  useEffect(() => {
    if (compartido.data) {
      cargarProblema(compartido.data.problema)
      guardarRespuesta(compartido.data.solucion)
    }
  }, [compartido.data, cargarProblema, guardarRespuesta])

  // Al recargar la página se pierde la solución, que vive en memoria. El historial sí sobrevive,
  // así que se ofrece volver a resolver el último problema en vez de dejar la pantalla vacía.
  const ultimo = useMemo(() => leerHistorial()[0], [])
  const reabrir = useMutation({
    mutationFn: api.resolver,
    onSuccess: (datos) => {
      cargarProblema(datos.problema)
      guardarRespuesta(datos)
    },
  })

  // Cada solución nueva empieza en el primer paso.
  useEffect(() => {
    if (respuesta) reiniciar(respuesta.pasos.length)
  }, [respuesta, reiniciar])

  // Al abrir el panel se lleva a la vista, para que se note dónde apareció.
  useEffect(() => {
    if (editando) panelEdicion.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
  }, [editando])

  /** La solución nueva reemplaza a la anterior y empieza otra vez en el primer paso. */
  function alResolverDeNuevo() {
    setEditando(false)
    setModo('paso')
    setActualizada(true)
    window.scrollTo?.({ top: 0, behavior: 'smooth' })
  }

  /** Se imprime el desarrollo completo, no solo el paso en pantalla. */
  function imprimir() {
    setModo('todo')
    setTimeout(() => window.print(), 0)
  }

  if (!respuesta) {
    return (
      <section className="mx-auto flex max-w-[880px] flex-col gap-3 pt-6">
        <h1 className="text-[32px] leading-tight font-extrabold">Solución</h1>
        {slug && compartido.isPending && <p className="text-cuerpo">Abriendo el enlace…</p>}
        {slug && compartido.isError && (
          <p role="alert" className="rounded-[18px] bg-error-suave p-4 font-medium text-error">
            {mensajeError(compartido.error)}
          </p>
        )}
        {!slug && (
          <>
            <p className="text-cuerpo">
              Todavía no hay un problema resuelto.{' '}
              <Link to="/calculadora" className="font-semibold text-tinta underline">
                Ir a la calculadora
              </Link>
            </p>
            {ultimo && (
              <p className="text-cuerpo">
                ¿Recargaste la página?{' '}
                <button
                  type="button"
                  onClick={() => reabrir.mutate(ultimo.problema)}
                  disabled={reabrir.isPending}
                  className="font-semibold text-tinta underline disabled:no-underline disabled:opacity-60"
                >
                  {reabrir.isPending ? 'Resolviendo…' : `Volver a abrir «${ultimo.titulo}»`}
                </button>
              </p>
            )}
            {reabrir.isError && (
              <p role="alert" className="rounded-[18px] bg-error-suave p-4 font-medium text-error">
                {mensajeError(reabrir.error)}
              </p>
            )}
          </>
        )}
      </section>
    )
  }

  return (
    <section className="flex flex-col gap-6">
      <ResumenSolucion
        respuesta={respuesta}
        acciones={
          <>
            <BotonExportar problema={respuesta.problema} formato="pdf" className={BOTON_PRINCIPAL} />
            <CompartirEnlace
              problema={respuesta.problema}
              className={`${BOTON_SECUNDARIO} w-full bg-tarjeta`}
            />
          </>
        }
      />

      {actualizada && (
        <p role="status" className="rounded-[18px] bg-mostaza-suave px-5 py-3 font-medium text-tinta">
          Solución actualizada con tus cambios. Empieza otra vez desde el primer paso.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2 print:hidden">
        <button
          type="button"
          aria-expanded={editando}
          aria-controls="editar-modelo"
          onClick={() => {
            setEditando(!editando)
            setActualizada(false)
          }}
          className="inline-flex min-h-10 items-center gap-2 rounded-full bg-mostaza-suave px-4 text-sm font-semibold text-tinta hover:bg-mostaza focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grafito"
        >
          <Pencil aria-hidden className="size-4" />
          {editando ? 'Cerrar edición' : 'Editar modelo'}
        </button>
        <div
          role="group"
          aria-label="Modo de vista"
          className="inline-flex gap-1 rounded-full bg-tarjeta p-1"
        >
          {MODOS.map(({ valor, etiqueta }) => (
            <button
              key={valor}
              type="button"
              aria-pressed={modo === valor}
              onClick={() => setModo(valor)}
              className={`${BOTON_PILDORA} min-h-9`}
            >
              {etiqueta}
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-pressed={decimales}
          onClick={alternarDecimales}
          className={BOTON_PILDORA}
        >
          Ver decimales
        </button>
        <BotonExportar problema={respuesta.problema} formato="json" className={BOTON_PILDORA} />
        <button type="button" onClick={imprimir} className={BOTON_PILDORA}>
          Imprimir
        </button>
      </div>

      {editando && (
        <section
          id="editar-modelo"
          ref={panelEdicion}
          aria-labelledby="titulo-editar-modelo"
          className="mx-auto flex w-full max-w-[880px] scroll-mt-6 flex-col gap-[18px] print:hidden"
        >
          <div className="flex flex-col gap-1">
            <h2 id="titulo-editar-modelo" className="text-2xl font-extrabold">
              Edita tu modelo
            </h2>
            <p className="text-cuerpo">
              Corrige lo que haga falta y vuelve a resolverlo: la solución de abajo se reemplaza.
            </p>
          </div>
          <FormularioModelo
            onResuelto={alResolverDeNuevo}
            textoResolver="Volver a resolver paso a paso"
          />
        </section>
      )}

      {modo === 'paso' ? (
        <VistaPasoAPaso pasos={respuesta.pasos} />
      ) : (
        <VistaCompleta pasos={respuesta.pasos} />
      )}
    </section>
  )
}
