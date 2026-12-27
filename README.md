# mi-api-rest-checkpoint1

**Estudiante:** Juan Elías Rodríguez

## Descripción

API REST de **productos** desarrollada con Hono y TypeScript sobre Cloudflare Workers. Es la evolución del Worker base del primer checkpoint (mismo repositorio y misma URL pública): ahora define rutas REST con los métodos GET, POST, PUT y DELETE, lee parámetros dinámicos, valida el cuerpo de las solicitudes y responde siempre con JSON y códigos de estado HTTP adecuados.

Todavía no hay base de datos: las rutas trabajan con un arreglo temporal en memoria y simulan la creación, actualización y eliminación. La persistencia real (Cloudflare KV) se incorpora en el siguiente módulo.

## Entidad elegida: Producto

```ts
interface Producto {
  id: string
  nombre: string
  precio: number
  categoria: string
}
```

## Tecnologías utilizadas

- Cloudflare Workers
- Hono
- TypeScript
- Wrangler CLI 4
- Node.js y npm
- Git y GitHub

## Instalación de dependencias

Requisitos: Node.js y una cuenta de Cloudflare.

```bash
npm install
```

## Ejecutar localmente

```bash
npx wrangler dev
```

La API queda disponible en `http://localhost:8787`.

Para verificar los tipos de TypeScript:

```bash
npm run typecheck
```

## Desplegar

La primera vez hay que autenticarse:

```bash
npx wrangler login
```

Despliegue:

```bash
npx wrangler deploy
```

## URL pública de la API

https://mi-api-rest-checkpoint1.juan-elias-rod-qa.workers.dev

## Endpoints

| Método | Ruta | Propósito | Códigos |
| --- | --- | --- | --- |
| GET | `/` | Información de la API y lista de endpoints | 200 |
| GET | `/productos` | Lista todos los productos | 200 |
| GET | `/productos/:id` | Devuelve un producto por su id | 200, 404 |
| POST | `/productos` | Crea un producto (simulado) | 201, 400 |
| PUT | `/productos/:id` | Actualiza un producto (simulado) | 200, 400, 404 |
| DELETE | `/productos/:id` | Elimina un producto (simulado) | 200, 404 |

Cualquier otra ruta responde `404` con un JSON.

## Cuerpo esperado en POST y PUT

```json
{
  "nombre": "Webcam",
  "precio": 32000,
  "categoria": "periféricos"
}
```

## Ejemplos de respuestas JSON

`GET /productos` (200):

```json
{
  "message": "Lista de productos",
  "data": [
    { "id": "1", "nombre": "Teclado mecánico", "precio": 45000, "categoria": "periféricos" },
    { "id": "2", "nombre": "Mouse inalámbrico", "precio": 18000, "categoria": "periféricos" },
    { "id": "3", "nombre": "Monitor 24 pulgadas", "precio": 220000, "categoria": "monitores" }
  ]
}
```

`GET /productos/2` (200):

```json
{
  "message": "Producto encontrado",
  "data": { "id": "2", "nombre": "Mouse inalámbrico", "precio": 18000, "categoria": "periféricos" }
}
```

`GET /productos/99` (404):

```json
{ "message": "No existe un producto con id 99" }
```

`POST /productos` (201):

```json
{
  "message": "Producto creado",
  "data": { "id": "54458b4c-63be-4e47-af1d-feae1e0ffb6b", "nombre": "Webcam", "precio": 32000, "categoria": "periféricos" }
}
```

`POST /productos` con datos incompletos (400):

```json
{ "message": "El campo precio es obligatorio y debe ser un número mayor o igual a 0" }
```

`PUT /productos/1` (200):

```json
{
  "message": "Producto actualizado",
  "data": { "id": "1", "nombre": "Teclado RGB", "precio": 50000, "categoria": "periféricos" }
}
```

`DELETE /productos/3` (200):

```json
{ "message": "Producto eliminado", "id": "3" }
```

## Validaciones implementadas

- El cuerpo de POST y PUT se lee con `await c.req.json()`. Si no es un JSON válido, responde `400`.
- `nombre` y `categoria` son obligatorios y deben ser texto.
- `precio` es obligatorio, debe ser un número y no puede ser negativo.
- Si falta o es incorrecto algún campo, responde `400` con un mensaje que indica cuál.
- En las rutas con `:id`, si el producto no existe, responde `404`.

## Estructura del proyecto

| Archivo | Para qué sirve |
| --- | --- |
| `src/index.ts` | Aplicación Hono: interfaz `Producto`, rutas y validaciones. |
| `wrangler.toml` | Configuración del Worker: `name` (mi-api-rest-checkpoint1), `main` (src/index.ts) y `compatibility_date`. |
| `package.json` | Dependencias (Hono, Wrangler, TypeScript) y scripts. |
| `package-lock.json` | Versiones exactas de las dependencias. |
| `tsconfig.json` | Configuración de TypeScript. |
| `.gitignore` | Evita subir `node_modules`, `.wrangler` y archivos con credenciales. |

## Uso de IA

Usé Claude como asistente para preparar el código y la documentación. Yo ejecuté el proyecto, desplegué el Worker en mi cuenta de Cloudflare y entregué el trabajo en la plataforma.
