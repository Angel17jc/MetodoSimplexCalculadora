import { EditorModelo } from '@/features/modelo/EditorModelo'
import { tamanoDe } from '@/features/modelo/modelo'
import { PasoObjetivo } from '@/features/modelo/PasoObjetivo'
import { PasoTamano } from '@/features/modelo/PasoTamano'
import { useModelo } from '@/stores/modelo'

export function Calculadora() {
  const { objetivo, modelo, version, generar, cambiarObjetivo, actualizarModelo, limpiarTodo } =
    useModelo()

  function limpiar() {
    if (modelo && !window.confirm('¿Reiniciar todo el modelo?')) return
    limpiarTodo()
  }

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-semibold">Calculadora</h1>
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
            onResolver={actualizarModelo}
          />
        </>
      )}
    </section>
  )
}
