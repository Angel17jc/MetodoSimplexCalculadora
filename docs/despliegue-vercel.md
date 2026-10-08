# Desplegar en Vercel (y Neon)

Guía para poner la calculadora en internet, gratis y sin tarjeta. El **frontend y la API van juntos en Vercel**, en una sola dirección, y la base de datos (opcional) en **Neon**.

Para el servidor de la facultad, con Docker, la guía es otra: [despliegue.md](despliegue.md).

**Tiempo estimado:** 1 hora, casi toda haciendo clic.

---

## Qué queda desplegado

| Dirección | Qué es |
|---|---|
| `https://<proyecto>.vercel.app/` | La calculadora |
| `https://<proyecto>.vercel.app/api/v1/health` | La API |
| `https://<proyecto>.vercel.app/api/v1/docs` | La documentación de la API (Swagger) |

Como todo vive en el mismo dominio, no hace falta configurar CORS.

---

## Qué hay en el repositorio para esto

| Archivo | Para qué |
|---|---|
| `vercel.json` | Compila el frontend, publica `frontend/dist` y manda `/api/...` a la función Python |
| `api/index.py` | Punto de entrada: expone la misma app FastAPI de siempre |
| `requirements.txt` | Instala el backend (`./backend`) con sus dependencias |

No hay que tocar nada de esto para desplegar.

---

## Paso 1 · Crear el proyecto en Vercel

1. Entrar a <https://vercel.com> y crear la cuenta **con GitHub**.
2. **Add New… → Project** e importar `Angel17jc/MetodoSimplexCalculadora`.
3. En la pantalla de configuración:
   - **Framework Preset:** `Other`.
   - **Root Directory:** dejar la raíz del repositorio (no elegir `frontend`).
   - **Build & Output:** no tocar nada; lo define `vercel.json`.
4. Pulsar **Deploy** y esperar (la primera vez tarda unos minutos: instala npm y pip).

> ⚠️ **Importante:** la rama por defecto del repositorio es `develop`, así que Vercel publicará esa. Para que producción salga de `main`: **Settings → Git → Production Branch → `main` → Save**, y volver a desplegar.

Cuando termine, abrir la dirección que da Vercel y comprobar `…/api/v1/health`: debe responder `{"estado":"ok","base_de_datos":false}`.

Con esto ya funciona **todo menos compartir por enlace**: resolver, el paso a paso, exportar JSON y PDF, importar, el historial y los ejemplos.

---

## Paso 2 · Base de datos en Neon (opcional)

Solo hace falta para el botón **Compartir enlace**.

1. Crear cuenta en <https://neon.com> (plan Free, sin tarjeta) y un proyecto, por ejemplo `simplex`.
2. Copiar la cadena de conexión **con pooler** (la que dice *Pooled connection*). Se ve así:

   ```
   postgresql://usuario:clave@ep-algo-pooler.region.aws.neon.tech/neondb?sslmode=require
   ```

3. Cambiar `postgresql://` por `postgresql+psycopg://` (es el controlador que usamos):

   ```
   postgresql+psycopg://usuario:clave@ep-algo-pooler.region.aws.neon.tech/neondb?sslmode=require
   ```

### Crear las tablas

Desde tu equipo, una sola vez (usa la cadena **sin** pooler si Neon la ofrece aparte; ambas sirven):

```powershell
cd backend
$env:DATABASE_URL = "postgresql+psycopg://usuario:clave@ep-algo.region.aws.neon.tech/neondb?sslmode=require"
.\.venv\Scripts\alembic.exe upgrade head
```

Debe imprimir `Running upgrade -> 508b32e816ee, crear tablas iniciales`.

### Decírselo a Vercel

En Vercel: **Settings → Environment Variables** y agregar, para *Production* y *Preview*:

| Nombre | Valor |
|---|---|
| `DATABASE_URL` | la cadena **con pooler** del paso 2 |
| `ENTORNO` | `produccion` |

Después, **Deployments → … → Redeploy** para que tome las variables.

Comprobación: `…/api/v1/health` ahora responde `"base_de_datos": true` y en la pantalla de solución aparece el botón **Compartir enlace**.

---

## Paso 3 · Comprobar que todo quedó bien

Con la app abierta:

1. **Ejemplos → Ejemplo del profesor (maximizar) → Resolver.** Debe dar `Z = 8375/2`.
2. Recorrer el **paso a paso** con *Siguiente* y las flechas del teclado.
3. **Exportar PDF**: se descarga el desarrollo completo.
4. **Exportar JSON** y volver a importarlo en la calculadora: mismo resultado.
5. Si configuraste Neon: **Compartir enlace**, abrir el enlace copiado en otra pestaña y ver que carga el problema.

---

## Cómo se actualiza

- Cada push a `main` despliega producción automáticamente.
- Cada Pull Request genera una dirección de prueba, para revisar antes de mezclar.
- GitHub Actions sigue corriendo las pruebas; Vercel solo publica.

---

## Problemas comunes

| Síntoma | Causa | Solución |
|---|---|---|
| La página carga pero todo falla con error de API | La función Python no se construyó | Revisar el log del despliegue: debe aparecer la instalación de `requirements.txt` |
| En el log: `Package metadata name … does not match given name backend` | El `name` de `backend/pyproject.toml` dejó de coincidir con la carpeta | Debe ser `name = "backend"`: uv deduce el nombre de la ruta |
| En el log: `Distribution not found at: file:///…/file:./backend` | `requirements.txt` trae una ruta con `file:` | Debe ser solo `./backend` |
| `…/api/v1/health` da 404 | Vercel está publicando una rama vieja, o el *Root Directory* quedó en `frontend` | Revisar **Settings → Git** y **Settings → Build** |
| Entras a `/solucion/abc` y da 404 | Falta el rewrite del SPA | Confirmar que `vercel.json` está en la raíz y se subió |
| *Compartir enlace* no aparece | No hay `DATABASE_URL`, o no se redeployó | Agregar la variable y volver a desplegar |
| Error de conexión a la base de datos | Falta `sslmode=require` o el prefijo `postgresql+psycopg://` | Corregir la cadena en las variables de entorno |
| El PDF tarda la primera vez | Arranque en frío de la función | Normal; las siguientes son rápidas |

---

## Límites del plan gratuito (octubre de 2026)

- **Vercel Hobby:** gratis para proyectos **no comerciales** (este lo es), sin tarjeta. Las respuestas no pueden pasar de 4,5 MB; nuestro PDF más pesado ronda los 30 KB.
- **Neon Free:** 1 GB de almacenamiento por proyecto, sin caducidad. La base de datos se duerme cuando no se usa y despierta sola.

Si algún día el proyecto necesita más, el mismo repositorio se puede desplegar con Docker en cualquier servidor, incluido el de la facultad, sin cambiar el código.
