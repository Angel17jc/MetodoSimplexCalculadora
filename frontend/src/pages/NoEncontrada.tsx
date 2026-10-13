import { Link } from 'react-router'

import { useTitulo } from '@/lib/titulo'

export function NoEncontrada() {
  useTitulo('Página no encontrada')

  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-semibold">Página no encontrada</h1>
      <p className="text-slate-600">
        La dirección no existe.{' '}
        <Link to="/calculadora" className="font-medium text-slate-900 underline">
          Ir a la calculadora
        </Link>
      </p>
    </section>
  )
}
