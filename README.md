# mi-api-rest-checkpoint1

**Estudiante:** Juan Elías Rodríguez

## Descripción

API REST de **productos** serverless, desarrollada con Hono y TypeScript, persistente en Cloudflare KV y desplegada en Cloudflare Workers. Es la versión final del proyecto que empezó como un Worker base (módulo 1), pasó a una API REST con Hono (módulo 2) y ahora guarda los datos de forma permanente (módulo 3).

Incluye CRUD completo, validación de datos, manejo de errores con códigos HTTP, CORS, logs de cada petición y monitoreo en producción con `wrangler tail`.

## Tecnologías utilizadas

- Cloudflare Workers
- Cloudflare KV
- Hono (con el middleware `hono/cors`)
- TypeScript
- Wrangler CLI 4
- Node.js y npm
- Git y GitHub

## URL pública de la API

https://mi-api-rest-checkpoint1.juan-elias-rod-qa.workers.dev

## Instalación y ejecución

Requisitos: Node.js y una cuenta de Cloudflare.

```bash
npm install
```

Ejecutar localmente (Wrangler simula KV en tu máquina):

```bash
npx wrangler dev
```

Verificar tipos:

```bash
npm run typecheck
```

Crear el namespace de KV en tu propia cuenta (una sola vez) y copiar el `id` que muestra en `wrangler.toml`:

```bash
npx wrangler kv namespace create PRODUCTOS_KV
```

Desplegar:

```bash
npx wrangler login
npx wrangler deploy
```

Ver los logs en producción:

```bash
npx wrangler tail
```

## Endpoints

| Método | Ruta | Propósito | Códigos |
| --- | --- | --- | --- |
| GET | `/` | Información de la API y lista de endpoints | 200 |
| GET | `/api/productos` | Lista los productos guardados en KV | 200 |
| GET | `/api/productos/:id` | Devuelve un producto por id | 200, 404 |
| POST | `/api/productos` | Crea un producto y lo guarda en KV | 201, 400 |
| PUT | `/api/productos/:id` | Actualiza un producto existente | 200, 400, 404 |
| DELETE | `/api/productos/:id` | Elimina un producto | 200, 404 |

Cualquier otra ruta responde `404`. Un error inesperado responde `500` con un JSON genérico.

## Ejemplos de solicitudes y respuestas

Cuerpo esperado en POST y PUT:

```json
{
  "nombre": "Webcam",
  "precio": 32000,
  "categoria": "periféricos"
}
```

Crear (`POST /api/productos`, 201):

```bash
curl -X POST https://mi-api-rest-checkpoint1.juan-elias-rod-qa.workers.dev/api/productos \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Webcam","precio":32000,"categoria":"periféricos"}'
```

```json
{
  "message": "Producto creado",
  "data": {
    "id": "4094492b-52c2-40ef-8c3f-05983fb620c5",
    "nombre": "Webcam",
    "precio": 32000,
    "categoria": "periféricos"
  }
}
```

Consultar (`GET /api/productos/:id`, 404 si no existe):

```json
{ "message": "No existe un producto con id 4094492b-52c2-40ef-8c3f-05983fb620c5" }
```

Datos incompletos (`POST`, 400):

```json
{ "message": "El campo precio es obligatorio y debe ser un número mayor o igual a 0" }
```

Eliminar (`DELETE /api/productos/:id`, 200):

```json
{ "message": "Producto eliminado", "id": "4094492b-52c2-40ef-8c3f-05983fb620c5" }
```

## Uso de Cloudflare KV

KV es un almacenamiento clave-valor global. En `wrangler.toml` se declara el binding:

```toml
[[kv_namespaces]]
binding = "PRODUCTOS_KV"
id = "cb451c0cae334e5e8846392a85b2c464"
```

El nombre del binding es **`PRODUCTOS_KV`** y es el mismo en `wrangler.toml` y en el código. Se accede como `c.env.PRODUCTOS_KV`, con el tipo `KVNamespace` definido en `Bindings`. Cada producto se guarda como texto JSON bajo la clave `producto:<id>`:

- Crear y actualizar: `put(clave, JSON.stringify(producto))`.
- Leer: `get(clave, 'json')` devuelve el objeto ya convertido (o `null` si no existe, y se responde 404).
- Listar: `list({ prefix: "producto:" })` y un `get` por cada clave.
- Eliminar: `delete(clave)`.

Todas las operaciones usan `await`. Los datos se conservan al reiniciar o volver a desplegar el Worker.

## CORS y medidas de seguridad

- **CORS:** el middleware `cors()` de Hono se aplica a `/api/*`. Permite los métodos GET, POST, PUT, DELETE y OPTIONS y el encabezado `Content-Type`, y responde las solicitudes preflight con 204. El origen permitido sale de la variable `CORS_ORIGIN` de `wrangler.toml` (hoy `*`, porque la API es pública y de práctica; en una app real se reemplaza por el dominio del frontend).
- **Validación de entrada:** `nombre` y `categoria` deben ser texto, `precio` un número mayor o igual a 0, y el cuerpo debe ser un JSON válido. Si no, responde 400.
- **Manejo de errores:** `app.onError` devuelve un 500 genérico sin exponer detalles internos, y el error real queda en los logs.
- **Sin secretos en el repositorio:** el `id` del namespace de KV es un identificador, no una credencial. `.gitignore` excluye `node_modules/`, `.wrangler/`, `.dev.vars`, `.env` y `*.log`. La autenticación con Cloudflare se hace con `wrangler login`, fuera del repositorio.

## Evidencia de pruebas exitosas en producción

Flujo completo contra la URL pública: crear, consultar, actualizar, verificar el cambio, listar, error de validación, eliminar y comprobar el 404. Las imágenes muestran las respuestas reales de la API desplegada (HTTP, encabezado CORS y cuerpo JSON), obtenidas con peticiones `fetch` desde el navegador.

**Prueba 1: crear (201), consultar (200) y actualizar (200)**

![Prueba 1](evidencias/prueba-1-crear-consultar-actualizar.jpg)

**Prueba 2: el cambio persiste, listado (200) y validación (400)**

![Prueba 2](evidencias/prueba-2-persistencia-listado-400.jpg)

**Prueba 3: eliminar (200) y consulta posterior (404)**

![Prueba 3](evidencias/prueba-3-eliminar-y-404.jpg)

## Monitoreo con wrangler tail

Con `npx wrangler tail` activo se ejecutó el mismo flujo de peticiones. Cada una queda registrada con su método, ruta, código y duración gracias al middleware de logs del Worker.

![wrangler tail](evidencias/wrangler-tail.png)

## Estructura del proyecto

| Archivo | Para qué sirve |
| --- | --- |
| `src/index.ts` | Aplicación Hono: interfaz `Producto`, CORS, rutas, validaciones, logs y manejo de errores. |
| `wrangler.toml` | Configuración: nombre, entrada, variable `CORS_ORIGIN` y binding `PRODUCTOS_KV`. |
| `package.json` | Dependencias (Hono, Wrangler, TypeScript) y scripts. |
| `package-lock.json` | Versiones exactas de las dependencias. |
| `tsconfig.json` | Configuración de TypeScript. |
| `evidencias/` | Capturas de las pruebas y de los logs. |
| `.gitignore` | Evita subir `node_modules`, `.wrangler` y archivos con credenciales. |

## Uso de IA

Usé Claude como asistente para preparar el código y la documentación. Yo creé el namespace de KV, desplegué el Worker en mi cuenta de Cloudflare, ejecuté `wrangler tail` y entregué el trabajo en la plataforma.
