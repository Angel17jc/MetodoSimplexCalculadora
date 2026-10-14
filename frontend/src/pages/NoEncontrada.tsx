import { Link } from 'react-router'

import { useTitulo } from '@/lib/titulo'

export function NoEncontrada() {
  useTitulo('Página no encontrada')

  return (
    <section className="mx-auto flex max-w-[880px] flex-col gap-4 pt-6">
      <h1 className="text-[32px] leading-tight font-extrabold">Página no encontrada</h1>
      <p className="text-cuerpo">
        La dirección no existe.{' '}
        <Link to="/calculadora" className="font-semibold text-tinta underline">
          Ir a la calculadora
        </Link>
      </p>
    </section>
  )
}
