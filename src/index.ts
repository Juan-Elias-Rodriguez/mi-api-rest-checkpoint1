import { Hono } from 'hono'

interface Producto {
  id: string
  nombre: string
  precio: number
  categoria: string
}

const app = new Hono()

const productos: Producto[] = [
  { id: '1', nombre: 'Teclado mecánico', precio: 45000, categoria: 'periféricos' },
  { id: '2', nombre: 'Mouse inalámbrico', precio: 18000, categoria: 'periféricos' },
  { id: '3', nombre: 'Monitor 24 pulgadas', precio: 220000, categoria: 'monitores' }
]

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

app.get('/', (c) => {
  return c.json(
    {
      message: 'API de productos con Hono',
      version: '2.0.0',
      endpoints: ['GET /productos', 'GET /productos/:id', 'POST /productos', 'PUT /productos/:id', 'DELETE /productos/:id']
    },
    200
  )
})

app.get('/productos', (c) => {
  return c.json({ message: 'Lista de productos', data: productos }, 200)
})

app.get('/productos/:id', (c) => {
  const id = c.req.param('id')
  const producto = productos.find((p) => p.id === id)

  if (!producto) {
    return c.json({ message: `No existe un producto con id ${id}` }, 404)
  }

  return c.json({ message: 'Producto encontrado', data: producto }, 200)
})

app.post('/productos', async (c) => {
  let body: Partial<Producto>
  try {
    body = await c.req.json<Partial<Producto>>()
  } catch {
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

  return c.json({ message: 'Producto creado', data: nuevo }, 201)
})

app.put('/productos/:id', async (c) => {
  const id = c.req.param('id')
  const existente = productos.find((p) => p.id === id)

  if (!existente) {
    return c.json({ message: `No existe un producto con id ${id}` }, 404)
  }

  let body: Partial<Producto>
  try {
    body = await c.req.json<Partial<Producto>>()
  } catch {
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

  return c.json({ message: 'Producto actualizado', data: actualizado }, 200)
})

app.delete('/productos/:id', (c) => {
  const id = c.req.param('id')
  const existente = productos.find((p) => p.id === id)

  if (!existente) {
    return c.json({ message: `No existe un producto con id ${id}` }, 404)
  }

  return c.json({ message: 'Producto eliminado', id }, 200)
})

app.notFound((c) => {
  return c.json({ message: 'Ruta no encontrada' }, 404)
})

export default app
