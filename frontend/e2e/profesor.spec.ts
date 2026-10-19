import { expect, test } from '@playwright/test'

/** Ejemplo del profesor (PLAN.md §10): Max 10x1 + 15x2; x1 ≤ 400; 15x1 + 20x2 ≥ 500; 8x2 = 100. */
const RESTRICCIONES = [
  { x1: '1', x2: '', signo: '<=', b: '400' },
  { x1: '15', x2: '20', signo: '>=', b: '500' },
  { x1: '', x2: '8', signo: '=', b: '100' },
]

const SIMBOLO: Record<string, string> = { '<=': '≤', '>=': '≥', '=': '=' }

test('recorre el ejemplo del profesor paso a paso con Dos Fases', async ({ page }) => {
  await page.goto('/calculadora')
  await page.getByLabel('Cantidad de variables').fill('2')
  await page.getByLabel('Cantidad de restricciones').fill('3')
  await page.getByRole('button', { name: 'Generar Modelo' }).click()

  await page.getByLabel('Coeficiente de X1 en la función objetivo').fill('10')
  await page.getByLabel('Coeficiente de X2 en la función objetivo').fill('15')
  for (const [indice, { x1, x2, signo, b }] of RESTRICCIONES.entries()) {
    const numero = indice + 1
    if (x1) await page.getByLabel(`Coeficiente de X1 en la restricción ${numero}`).fill(x1)
    if (x2) await page.getByLabel(`Coeficiente de X2 en la restricción ${numero}`).fill(x2)
    // El radio va oculto bajo su botón: se pulsa el botón, como lo haría una persona.
    const signos = page.getByRole('group', { name: `Signo de la restricción ${numero}` })
    await signos.getByText(SIMBOLO[signo], { exact: true }).click()
    await expect(signos.getByRole('radio', { name: SIMBOLO[signo] })).toBeChecked()
    await page.getByLabel(`Lado derecho de la restricción ${numero}`).fill(b)
  }
  const aviso = page.getByText('Esta restricción usará variable artificial (Dos Fases).')
  await expect(aviso).toHaveCount(2)
  await page.getByRole('button', { name: 'Resolver paso a paso' }).click()

  await expect(page).toHaveURL(/\/solucion$/)
  const resumen = page.getByRole('region', { name: 'Resumen de la solución' })
  await expect(resumen).toContainText('Maximizar · Simplex extendido · Dos Fases')
  await expect(resumen).toContainText('Z = 8375/2')
  await expect(resumen).toContainText('x1 = 400')
  await expect(resumen).toContainText('x2 = 25/2')

  // Paso a paso: empieza en el modelo original.
  const panel = page.getByRole('article')
  const controles = page.getByRole('navigation', { name: 'Controles del paso a paso' })
  await expect(controles).toContainText('Paso 1 de 47')
  await expect(panel.getByRole('heading')).toHaveText('Modelo original')

  // Tabla inicial de la Fase 1, fila W y anulación de las artificiales.
  const saltar = controles.getByRole('button', { name: 'Siguiente iteración' })
  await saltar.click()
  await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveText(
    'Fase 1 · Tabla inicial',
  )
  await expect(panel.getByRole('heading')).toHaveText('Tabla inicial de la Fase 1')
  await page.keyboard.press('ArrowRight')
  await expect(panel.getByRole('heading')).toHaveText('Fila W inicial: 0 − W')
  await page.keyboard.press('ArrowRight')
  await expect(panel).toContainText('El último valor es el nuevo W: −500.')
  await page.keyboard.press('ArrowRight')
  await expect(panel).toContainText('El último valor es el nuevo W: −600.')

  // Iteración 1: entra x2 (−28) y sale A2 con pivote 8.
  await saltar.click()
  await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveText(
    'Fase 1 · Iteración 1',
  )
  await page.keyboard.press('ArrowRight')
  await expect(panel).toContainText('Entra x2: −28 es el menor negativo')
  await page.keyboard.press('ArrowRight')
  await expect(panel).toContainText('A2: 100 ÷ 8 = 25/2 ← menor')
  await page.keyboard.press('ArrowRight')
  await expect(panel.getByRole('heading')).toHaveText('Sale A2')
  await expect(page.locator('[data-resaltado="pivote"]')).toHaveText('8 (pivote)')
  const registro = page.getByRole('region', { name: 'Registro de Fase 1 · Iteración 1' })
  await expect(registro.getByRole('button', { name: /Sale A2/ })).toHaveAttribute(
    'aria-current',
    'step',
  )

  // Recorrido, Fase 2: Cj originales.
  await page
    .getByRole('navigation', { name: 'Recorrido' })
    .getByRole('button', { name: 'Ir a Fase 2 · Tabla inicial' })
    .click()
  await expect(panel.getByRole('heading')).toHaveText('Inicio de la Fase 2')
  await expect(panel).toContainText('(x1 = 10, x2 = 15, H1 = 0, H2 = 0)')

  // Ver decimales solo cambia la vista.
  await page.getByRole('button', { name: 'Ver decimales' }).click()
  await expect(resumen).toContainText('Z = 4187.5')
  await expect(resumen).toContainText('x2 = 12.5')
})
