# Desplegar en Render (y Neon)

Alternativa a [Vercel](despliegue-vercel.md). En Render el backend corre con **nuestro mismo Dockerfile**, así que lo que se publica es idéntico a lo que levanta `docker compose` en tu equipo.

**Cuándo conviene:** si quieren usar Docker tal cual, o como plan B si Vercel falla.

**Lo que hay que saber antes:** en el plan gratuito, el servicio **se duerme a los 15 minutos sin uso** y la siguiente visita tarda **entre 30 y 60 segundos** en responder. Para una sustentación, abre la página un par de minutos antes.

**Tiempo estimado:** 1 hora.

---

## Resumen

Son tres piezas, cada una gratis:

| Pieza | Dónde | Qué es |
|---|---|---|
| Base de datos | **Neon** | PostgreSQL (1 GB, sin caducidad) |
| API | **Render** → Web Service | Nuestro `backend/Dockerfile` |
| Frontend | **Render** → Static Site | El resultado de `npm run build` |

> La base de datos **de Render** también existe en plan gratis, pero **caduca a los 30 días**. Por eso usamos Neon.

---

## Paso 1 · Base de datos en Neon

Este paso sirve igual para Vercel y para Render. Si no quieren compartir problemas por enlace, sáltenlo: la app funciona sin base de datos.

1. Crear cuenta en <https://neon.com> (plan Free, sin tarjeta).
2. Crear un proyecto, por ejemplo `simplex`. Anotar la región.
3. En el panel, copiar la cadena **Pooled connection**. Se ve así:

   ```
   postgresql://usuario:clave@ep-algo-pooler.region.aws.neon.tech/neondb?sslmode=require
   ```

4. Cambiar el prefijo por el controlador que usa el proyecto:

   ```
   postgresql+psycopg://usuario:clave@ep-algo-pooler.region.aws.neon.tech/neondb?sslmode=require
   ```

5. Crear las tablas, una sola vez, desde tu equipo:

   ```powershell
   cd backend
   $env:DATABASE_URL = "postgresql+psycopg://usuario:clave@ep-algo-pooler.region.aws.neon.tech/neondb?sslmode=require"
   .\.venv\Scripts\alembic.exe upgrade head
   ```

   Debe imprimir `Running upgrade -> 508b32e816ee, crear tablas iniciales`.

Guarda esa cadena: la vas a pegar en Render (o en Vercel).

---

## Paso 2 · La API en Render

1. Crear cuenta en <https://render.com> con GitHub.
2. **New → Web Service** y elegir el repositorio `MetodoSimplexCalculadora`.
3. Configurar así:

   | Campo | Valor |
   |---|---|
   | Name | `simplex-api` |
   | Language / Runtime | **Docker** |
   | Branch | `main` |
   | Root Directory | `backend` |
   | Dockerfile Path | `backend/Dockerfile` |
   | Instance Type | Free |

4. **Docker Command** (muy importante): Render asigna el puerto en la variable `$PORT`, y nuestro Dockerfile usa el 8000 fijo. Hay que sobrescribir el comando:

   ```
   uvicorn app.main:app --host 0.0.0.0 --port $PORT --proxy-headers --forwarded-allow-ips=*
   ```

5. **Health Check Path:** `/api/v1/health`.

6. **Environment Variables:**

   | Nombre | Valor |
   |---|---|
   | `ENTORNO` | `produccion` |
   | `DATABASE_URL` | la cadena de Neon (solo si hiciste el paso 1) |
   | `CORS_ORIGENES` | `["https://simplex-web.onrender.com"]` (la URL del frontend; se completa en el paso 4) |

7. **Create Web Service** y esperar a que compile la imagen (unos minutos la primera vez).

Comprobación: `https://simplex-api.onrender.com/api/v1/health` debe responder `{"estado":"ok","base_de_datos":true}` (o `false` si no pusiste Neon).

---

## Paso 3 · El frontend en Render

1. **New → Static Site**, mismo repositorio.
2. Configurar:

   | Campo | Valor |
   |---|---|
   | Name | `simplex-web` |
   | Branch | `main` |
   | Root Directory | `frontend` |
   | Build Command | `npm ci && npm run build` |
   | Publish Directory | `dist` |

3. **Environment Variables:**

   | Nombre | Valor |
   |---|---|
   | `VITE_API_URL` | `https://simplex-api.onrender.com/api/v1` |

   Esta variable se usa **al compilar**: si la cambias después, hay que volver a desplegar.

4. **Redirects/Rewrites** (si no, las direcciones como `/solucion/abc` darán 404):

   | Source | Destination | Action |
   |---|---|---|
   | `/*` | `/index.html` | Rewrite |

5. **Create Static Site**.

---

## Paso 4 · Conectar las dos partes

Al terminar el paso 3 ya conoces la URL del frontend. Vuelve al servicio **simplex-api** → **Environment** y deja `CORS_ORIGENES` así:

```
["https://simplex-web.onrender.com"]
```

Guarda; Render reinicia el servicio solo. Sin esto, el navegador bloquea las llamadas a la API.

---

## Paso 5 · Comprobar

Abre la URL del frontend y:

1. **Ejemplos → Ejemplo del profesor (maximizar) → Resolver** → debe dar `Z = 8375/2`.
2. Recorre el paso a paso.
3. **Exportar PDF** y **Exportar JSON**, y vuelve a importar el JSON.
4. Si pusiste Neon: **Compartir enlace** y abre el enlace en otra pestaña.

La primera visita del día puede tardar hasta un minuto: es el servicio despertando.

---

## Problemas comunes

| Síntoma | Causa | Solución |
|---|---|---|
| La API no arranca y el log repite «No open ports detected» | El comando no usa `$PORT` | Revisar el **Docker Command** del paso 2 |
| El frontend carga pero todo falla con error de red | Falta CORS | Poner `CORS_ORIGENES` con la URL exacta del frontend, con `https://` y sin barra final |
| `/solucion/abc` da 404 | Falta la regla de Rewrite | Paso 3, punto 4 |
| La API responde 503 al guardar | No hay `DATABASE_URL` o Neon no responde | Revisar la variable y que la cadena lleve `sslmode=require` |
| Todo va lento la primera vez | El servicio estaba dormido | Normal en el plan gratuito |
| El servicio se suspende a mitad de mes | Se agotaron las 750 horas gratis | Tener un solo servicio web gratis por cuenta |

---

## Render frente a Vercel

| | Vercel | Render |
|---|---|---|
| Arranque en frío | No tiene | 30–60 s tras 15 min sin uso |
| Dominios | Uno solo, sin CORS | Dos, hay que configurar CORS |
| Qué se despliega | Front estático + función Python | Nuestro Dockerfile tal cual |
| Puertos y comandos | No hay que tocar nada | Hay que sobrescribir el comando por `$PORT` |

Por eso el despliegue principal del proyecto está en Vercel; Render queda como alternativa.
