import { defineConfig, devices } from '@playwright/test'

// Python del backend: el del entorno virtual (backend/.venv) salvo que se indique PYTHON.
const python =
  process.env.PYTHON ??
  (process.platform === 'win32' ? '.venv\\Scripts\\python.exe' : '.venv/bin/python')

// Puertos por defecto. Se cambian con PUERTO_API y PUERTO_WEB cuando otro proyecto los tiene
// ocupados; en Windows es común que algo de Docker ya escuche en el 8000.
const puertoApi = process.env.PUERTO_API ?? '8000'
const puertoWeb = process.env.PUERTO_WEB ?? '5173'
const direccionWeb = `http://localhost:${puertoWeb}`

/** Pruebas de punta a punta: levantan la API y Vite, y usan la calculadora como un estudiante. */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: direccionWeb,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: `${python} -m uvicorn app.main:app --port ${puertoApi}`,
      cwd: '../backend',
      url: `http://localhost:${puertoApi}/api/v1/health`,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: `npm run dev -- --port ${puertoWeb} --strictPort`,
      url: direccionWeb,
      env: { API_PROXY_TARGET: `http://localhost:${puertoApi}` },
      reuseExistingServer: !process.env.CI,
    },
  ],
})
