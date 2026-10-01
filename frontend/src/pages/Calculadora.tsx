import { useState } from 'react'

import { crearModelo, type ModeloFormulario, tamanoDe, type Tamano } from '@/features/modelo/modelo'
import { PasoTamano } from '@/features/modelo/PasoTamano'

export function Calculadora() {
  const [modelo, setModelo] = useState<ModeloFormulario | null>(null)

  function generar(tamano: Tamano) {
    setModelo((anterior) => crearModelo(tamano, anterior ?? undefined))
  }

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-semibold">Calculadora</h1>
      <PasoTamano
        tamano={modelo && tamanoDe(modelo)}
        onGenerar={generar}
        onLimpiar={() => setModelo(null)}
      />
    </section>
  )
}
