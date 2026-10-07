/** Nombre de variable con subíndice, como en el cuaderno: x1 → x₁, S2 → S₂. */
export function Variable({ nombre }: { nombre: string }) {
  const partes = /^([A-Za-z]+)(\d+)$/.exec(nombre)
  if (!partes) return <>{nombre}</>
  return (
    <>
      {partes[1]}
      <sub>{partes[2]}</sub>
    </>
  )
}
