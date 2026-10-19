import { readFile } from 'node:fs/promises'

import { expect, test } from '@playwright/test'

/** Resuelve el ejemplo «Simplex normal» (caso 3) desde la página de Ejemplos. */
async function resolverEjemplo(page: import('@playwright/test').Page) {
  await page.goto('/ejemplos')
  const ejemplo = page.getByRole('listitem').filter({ hasText: 'Simplex normal' })
  await ejemplo.getByRole('button', { name: 'Resolver' }).click()
  await expect(page).toHaveURL(/\/solucion$/)
  await expect(page.getByRole('region', { name: 'Resumen de la solución' })).toContainText('Z = 36')
}

test('exporta el desarrollo a JSON y lo vuelve a importar', async ({ page }) => {
  await resolverEjemplo(page)

  const [descarga] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Exportar JSON' }).click(),
  ])
  expect(descarga.suggestedFilename()).toBe('max-3x1-5x2.simplex.json')

  const ruta = await descarga.path()
  const archivo = JSON.parse(await readFile(ruta, 'utf-8'))
  expect(archivo.formato).toBe('simplex-paso-a-paso')
  expect(archivo.problema.coef_objetivo).toEqual(['3', '5'])
  expect(archivo.solucion.resultado.z).toBe('36')
  expect(archivo.solucion.pasos.length).toBeGreaterThan(10)

  // Se importa el mismo archivo en la calculadora y debe dar el mismo resultado.
  await page.goto('/calculadora')
  const [selector] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.getByRole('button', { name: 'Importar JSON' }).click(),
  ])
  await selector.setFiles(ruta)

  await expect(page).toHaveURL(/\/solucion$/)
  const resumen = page.getByRole('region', { name: 'Resumen de la solución' })
  await expect(resumen).toContainText('Estado: Óptimo')
  await expect(resumen).toContainText('Z = 36')
  await expect(resumen).toContainText('x1 = 2')

  // El modelo importado queda cargado en el formulario de «Editar modelo».
  await page.getByRole('button', { name: 'Editar modelo' }).click()
  const edicion = page.getByRole('region', { name: 'Edita tu modelo' })
  await expect(edicion.getByLabel('Coeficiente de X1 en la función objetivo')).toHaveValue('3')
  await expect(edicion.getByLabel('Lado derecho de la restricción 3')).toHaveValue('18')
})

test('exporta el desarrollo a PDF', async ({ page }) => {
  await resolverEjemplo(page)

  const [descarga] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Exportar PDF' }).click(),
  ])

  expect(descarga.suggestedFilename()).toBe('max-3x1-5x2.pdf')
  const contenido = await readFile(await descarga.path())
  expect(contenido.subarray(0, 4).toString()).toBe('%PDF')
  expect(contenido.byteLength).toBeGreaterThan(10_000)
})

test('avisa cuando el archivo importado no sirve', async ({ page }) => {
  await page.goto('/calculadora')

  const [selector] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.getByRole('button', { name: 'Importar JSON' }).click(),
  ])
  await selector.setFiles({
    name: 'roto.simplex.json',
    mimeType: 'application/json',
    buffer: Buffer.from('esto no es json'),
  })

  await expect(page.getByRole('alert')).toContainText('no es un JSON válido')
  await expect(page).toHaveURL(/\/calculadora$/)
})
