import { Hono } from 'hono'
import { cors } from 'hono/cors'

interface Producto {
  id: string
  nombre: string
  precio: number
  categoria: string
}

type Bindings = {
  PRODUCTOS_KV: KVNamespace
  CORS_ORIGIN?: string
}

const PREFIJO = 'producto:'

const app = new Hono<{ Bindings: Bindings }>()

app.use('*', async (c, next) => {
  const inicio = Date.now()
  await next()
  console.log(`${c.req.method} ${c.req.path} -> ${c.res.status} (${Date.now() - inicio} ms)`)
})

app.use('/api/*', (c, next) =>
  cors({
    origin: c.env.CORS_ORIGIN ?? '*',
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type']
  })(c, next)
)

function validarProducto(body: Partial<Producto>): string | null {
  if (!body.nombre || typeof body.nombre !== 'string') {
    return 'El campo nombre es obligatorio y debe ser texto'
  }
  if (typeof body.precio !== 'number' || body.precio < 0) {
    return 'El campo precio es obligatorio y debe ser un número mayor o igual a 0'
  }
  if (!body.categoria || typeof body.categoria !== 'string') {
    return 'El campo categoria es obligatorio y debe ser texto'
  }
  return null
}

async function leerCuerpo(c: { req: { json: <T>() => Promise<T> } }): Promise<Partial<Producto> | null> {
  try {
    return await c.req.json<Partial<Producto>>()
  } catch {
    return null
  }
}

app.get('/', (c) => {
  return c.json(
    {
      message: 'API de productos con Hono y Cloudflare KV',
      version: '3.0.0',
      endpoints: [
        'GET /api/productos',
        'GET /api/productos/:id',
        'POST /api/productos',
        'PUT /api/productos/:id',
        'DELETE /api/productos/:id'
      ]
    },
    200
  )
})

app.get('/api/productos', async (c) => {
  const lista = await c.env.PRODUCTOS_KV.list({ prefix: PREFIJO })
  const valores = await Promise.all(lista.keys.map((k) => c.env.PRODUCTOS_KV.get(k.name)))
  const data = valores
    .filter((v): v is string => v !== null)
    .map((v) => JSON.parse(v) as Producto)

  return c.json({ message: 'Lista de productos', total: data.length, data }, 200)
})

app.get('/api/productos/:id', async (c) => {
  const id = c.req.param('id')
  const valor = await c.env.PRODUCTOS_KV.get(PREFIJO + id)

  if (valor === null) {
    return c.json({ message: `No existe un producto con id ${id}` }, 404)
  }

  return c.json({ message: 'Producto encontrado', data: JSON.parse(valor) as Producto }, 200)
})

app.post('/api/productos', async (c) => {
  const body = await leerCuerpo(c)
  if (!body) {
    return c.json({ message: 'El cuerpo de la solicitud debe ser un JSON válido' }, 400)
  }

  const error = validarProducto(body)
  if (error) {
    return c.json({ message: error }, 400)
  }

  const nuevo: Producto = {
    id: crypto.randomUUID(),
    nombre: body.nombre as string,
    precio: body.precio as number,
    categoria: body.categoria as string
  }
  await c.env.PRODUCTOS_KV.put(PREFIJO + nuevo.id, JSON.stringify(nuevo))

  return c.json({ message: 'Producto creado', data: nuevo }, 201)
})

app.put('/api/productos/:id', async (c) => {
  const id = c.req.param('id')
  const existente = await c.env.PRODUCTOS_KV.get(PREFIJO + id)

  if (existente === null) {
    return c.json({ message: `No existe un producto con id ${id}` }, 404)
  }

  const body = await leerCuerpo(c)
  if (!body) {
    return c.json({ message: 'El cuerpo de la solicitud debe ser un JSON válido' }, 400)
  }

  const error = validarProducto(body)
  if (error) {
    return c.json({ message: error }, 400)
  }

  const actualizado: Producto = {
    id,
    nombre: body.nombre as string,
    precio: body.precio as number,
    categoria: body.categoria as string
  }
  await c.env.PRODUCTOS_KV.put(PREFIJO + id, JSON.stringify(actualizado))

  return c.json({ message: 'Producto actualizado', data: actualizado }, 200)
})

app.delete('/api/productos/:id', async (c) => {
  const id = c.req.param('id')
  const existente = await c.env.PRODUCTOS_KV.get(PREFIJO + id)

  if (existente === null) {
    return c.json({ message: `No existe un producto con id ${id}` }, 404)
  }

  await c.env.PRODUCTOS_KV.delete(PREFIJO + id)
  return c.json({ message: 'Producto eliminado', id }, 200)
})

app.notFound((c) => {
  return c.json({ message: 'Ruta no encontrada' }, 404)
})

app.onError((err, c) => {
  console.error(`Error interno: ${err.message}`)
  return c.json({ message: 'Error interno del servidor' }, 500)
})

export default app
