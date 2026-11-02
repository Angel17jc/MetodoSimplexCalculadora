import { Link, useRouteError } from 'react-router'

/**
 * Pantalla de último recurso cuando algo falla al dibujar una página.
 *
 * Sin esto, React Router muestra su propio aviso en inglés con el detalle técnico y **reemplaza
 * el Layout**: quien usa la calculadora se queda sin menú y sin forma de volver. Va en cada
 * página, no en la raíz, para que el encabezado y la navegación sigan ahí.
 */
export function ErrorInesperado() {
  const error = useRouteError()
  const detalle = error instanceof Error ? error.message : null

  return (
    <section className="mx-auto flex max-w-[880px] flex-col gap-4 pt-6" role="alert">
      <h1 className="text-[32px] leading-tight font-extrabold">Algo salió mal</h1>
      <p className="text-cuerpo">
        La página no se pudo mostrar. No perdiste nada: vuelve a la calculadora y escribe el modelo
        otra vez, o recarga para empezar de cero.
      </p>
      <div className="flex flex-wrap gap-2">
        <Link
          to="/calculadora"
          className="inline-flex min-h-11 items-center rounded-full bg-tinta px-4 text-sm font-semibold text-white hover:bg-grafito-oscuro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grafito"
        >
          Ir a la calculadora
        </Link>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="inline-flex min-h-11 items-center rounded-full bg-fondo px-4 text-sm font-semibold text-tinta hover:bg-suave focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grafito"
        >
          Recargar la página
        </button>
      </div>
      {detalle && (
        <p className="text-sm text-apagado">
          Detalle técnico, por si lo reportas: <code>{detalle}</code>
        </p>
      )}
    </section>
  )
}
