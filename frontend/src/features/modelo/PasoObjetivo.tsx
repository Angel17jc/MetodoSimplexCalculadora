import type { Objetivo } from '@/features/modelo/modelo'
import { Recuadro } from '@/features/modelo/Recuadro'

interface Props {
  objetivo: Objetivo
  onCambiar: (objetivo: Objetivo) => void
}

/** Paso 2: Maximizar (por defecto) o Minimizar. */
export function PasoObjetivo({ objetivo, onCambiar }: Props) {
  return (
    <Recuadro numero={2} titulo="Objetivo" gris>
      <div className="flex items-center gap-3">
        <label htmlFor="objetivo">Objetivo:</label>
        <select
          id="objetivo"
          value={objetivo}
          onChange={(evento) => onCambiar(evento.target.value as Objetivo)}
          className="w-48 rounded-md border border-slate-300 bg-white px-2 py-1.5 focus-visible:border-slate-900 focus-visible:outline-2 focus-visible:outline-slate-900/30"
        >
          <option value="max">Maximizar</option>
          <option value="min">Minimizar</option>
        </select>
      </div>
    </Recuadro>
  )
}
