import { useState } from 'react'

import { EditorModelo } from '@/features/modelo/EditorModelo'
import {
  crearModelo,
  type ModeloFormulario,
  type Objetivo,
  tamanoDe,
  type Tamano,
} from '@/features/modelo/modelo'
import { PasoObjetivo } from '@/features/modelo/PasoObjetivo'
import { PasoTamano } from '@/features/modelo/PasoTamano'

export function Calculadora() {
  const [modelo, setModelo] = useState<ModeloFormulario | null>(null)
  const [objetivo, setObjetivo] = useState<Objetivo>('max')
  // Cambia cada vez que se genera el modelo, para que el formulario del paso 3 se rearme.
  const [version, setVersion] = useState(0)

  function generar(tamano: Tamano) {
    setModelo((anterior) => crearModelo(tamano, anterior ?? undefined))
    setVersion((actual) => actual + 1)
  }

  function limpiarTodo() {
    setModelo(null)
    setObjetivo('max')
  }

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-semibold">Calculadora</h1>
      <PasoTamano
        tamano={modelo && tamanoDe(modelo)}
        onGenerar={generar}
        onLimpiar={limpiarTodo}
      />
      {modelo && (
        <>
          <PasoObjetivo objetivo={objetivo} onCambiar={setObjetivo} />
          <EditorModelo key={version} modeloInicial={modelo} />
        </>
      )}
    </section>
  )
}
