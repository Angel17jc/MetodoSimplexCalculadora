import type { Objetivo } from '@/features/modelo/modelo'

interface Props {
  objetivo: Objetivo
  onCambiar: (objetivo: Objetivo) => void
}

const OPCIONES: [Objetivo, string][] = [
  ['max', 'Maximizar'],
  ['min', 'Minimizar'],
]

/**
 * Interruptor Maximizar (por defecto) / Minimizar. Son radios nativos con forma de píldora:
 * el teclado (flechas) y los lectores de pantalla funcionan como en cualquier grupo de radio.
 */
export function PasoObjetivo({ objetivo, onCambiar }: Props) {
  return (
    <fieldset className="flex rounded-full bg-fondo p-[5px]">
      <legend className="sr-only">Objetivo</legend>
      {OPCIONES.map(([valor, texto]) => (
        <label key={valor} className="cursor-pointer">
          <input
            type="radio"
            name="objetivo"
            value={valor}
            checked={objetivo === valor}
            onChange={() => onCambiar(valor)}
            className="peer sr-only"
          />
          <span className="flex min-h-11 items-center rounded-full px-5 font-semibold text-cuerpo peer-checked:bg-grafito peer-checked:font-bold peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-grafito">
            {texto}
          </span>
        </label>
      ))}
    </fieldset>
  )
}
