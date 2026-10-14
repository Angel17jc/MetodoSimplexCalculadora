import type { Objetivo } from '@/features/modelo/modelo'
import { Recuadro } from '@/features/modelo/Recuadro'

interface Props {
  objetivo: Objetivo
  onCambiar: (objetivo: Objetivo) => void
}

/** Maximizar (por defecto) o Minimizar. */
export function PasoObjetivo({ objetivo, onCambiar }: Props) {
  return (
    <Recuadro>
      <div className="flex items-center gap-3">
        <label htmlFor="objetivo" className="font-semibold">
          Objetivo:
        </label>
        <select
          id="objetivo"
          value={objetivo}
          onChange={(evento) => onCambiar(evento.target.value as Objetivo)}
          className="min-h-11 w-48 rounded-[14px] border-2 border-borde bg-fondo px-3 focus-visible:border-grafito focus-visible:outline-none"
        >
          <option value="max">Maximizar</option>
          <option value="min">Minimizar</option>
        </select>
      </div>
    </Recuadro>
  )
}
