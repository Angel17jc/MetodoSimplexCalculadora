import { expect, test } from '@playwright/test'

/** Caso 3 de PLAN.md §16: Max 3x1 + 5x2; x1 ≤ 4; 2x2 ≤ 12; 3x1 + 2x2 ≤ 18 → x1 = 2, x2 = 6, Z = 36. */
test('resuelve el caso 3 desde la interfaz y muestra cada operación', async ({ page }) => {
  await page.goto('/calculadora')

  await page.getByLabel('Cantidad de variables').fill('2')
  await page.getByLabel('Cantidad de restricciones').fill('3')
  await page.getByRole('button', { name: 'Generar Modelo' }).click()
  await expect(page.getByRole('radio', { name: 'Maximizar' })).toBeChecked()

  await page.getByLabel('Coeficiente de X1 en la función objetivo').fill('3')
  await page.getByLabel('Coeficiente de X2 en la función objetivo').fill('5')
  const restricciones = [
    ['1', '', '4'],
    ['', '2', '12'],
    ['3', '2', '18'],
  ]
  for (const [fila, [x1, x2, b]] of restricciones.entries()) {
    const numero = fila + 1
    await page.getByLabel(`Coeficiente de X1 en la restricción ${numero}`).fill(x1)
    await page.getByLabel(`Coeficiente de X2 en la restricción ${numero}`).fill(x2)
    await page.getByLabel(`Lado derecho de la restricción ${numero}`).fill(b)
  }
  await page.getByRole('button', { name: 'Resolver paso a paso' }).click()

  await expect(page).toHaveURL(/\/solucion$/)
  const resumen = page.getByRole('region', { name: 'Resumen de la solución' })
  await expect(resumen).toContainText('Maximizar · Simplex normal')
  await expect(resumen).toContainText('Estado: Óptimo')
  await expect(resumen).toContainText('Z = 36')
  await expect(resumen).toContainText('x1 = 2')
  await expect(resumen).toContainText('x2 = 6')

  await page.getByRole('button', { name: 'Ver todo' }).click()
  const titulosDeGrupo = page.getByRole('main').getByRole('heading', { level: 2 })
  await expect(titulosDeGrupo).toHaveText([
    'Planteamiento',
    'Tabla inicial',
    'Iteración 1',
    'Iteración 2',
    'Resultado',
  ])
  await expect(page.getByRole('article')).toHaveCount(29)

  // Iteración 1: entra x2 (−5), la razón descarta el 0 y sale H2 con pivote 2.
  await expect(
    page.getByText('Entra x2: −5 es el menor negativo (el más alejado de 0).'),
  ).toBeVisible()
  await expect(page.getByText('H1: 4 ÷ 0 → división entre 0: no se considera')).toBeVisible()
  await expect(page.getByText('H2: 12 ÷ 2 = 6 ← menor')).toBeVisible()
  await expect(page.getByRole('heading', { name: "Fila pivote: R2'" })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Operación en R3', exact: true })).toBeVisible()

  // La tabla del paso "Sale H2" marca el pivote.
  const tablaSale = page.getByRole('table', { name: 'Tabla del paso 11' })
  await expect(tablaSale.locator('[data-resaltado="pivote"]')).toHaveText('2 (pivote)')

  await expect(page.getByRole('heading', { name: 'Lectura del resultado' })).toBeVisible()
})
