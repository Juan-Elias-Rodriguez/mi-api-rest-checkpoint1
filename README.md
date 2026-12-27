# mi-api-rest-checkpoint1

**Estudiante:** Juan Elías Rodríguez

## Descripción

Base operativa de una API REST en **Cloudflare Workers**. Es el primer checkpoint del Proyecto Final: el Worker responde a cualquier solicitud con un objeto JSON y está desplegado en una URL pública de `workers.dev`. No tiene lógica de negocio todavía; sirve para comprobar el flujo completo: código local → prueba local → repositorio de GitHub → despliegue en Cloudflare.

## Tecnologías utilizadas

- Cloudflare Workers
- JavaScript con módulos ESM (`export default`)
- Wrangler CLI 4
- Node.js y npm
- Git y GitHub

## Instalación de dependencias

Requisitos: Node.js y una cuenta de Cloudflare.

```bash
npm install
```

## Ejecutar el Worker localmente

```bash
npx wrangler dev
```

Abrir la dirección local que muestra la terminal (por defecto `http://localhost:8787`).

## Desplegar el Worker

La primera vez hay que autenticarse:

```bash
npx wrangler login
```

Despliegue:

```bash
npx wrangler deploy
```

## URL pública del despliegue

https://mi-api-rest-checkpoint1.juan-elias-rod-qa.workers.dev

## Ejemplo de respuesta

Encabezado: `Content-Type: application/json`

```json
{
  "status": "online",
  "message": "API Base Operativa",
  "version": "1.0.0"
}
```

## Estructura del proyecto

| Archivo | Para qué sirve |
|---|---|
| `src/index.js` | Punto de entrada. El método `fetch` devuelve la respuesta JSON. |
| `wrangler.toml` | Configuración: `name` (`mi-api-rest-checkpoint1`), `main` (`src/index.js`) y `compatibility_date`. |
| `package.json` | Dependencias (Wrangler) y scripts. |
| `package-lock.json` | Versiones exactas de las dependencias. |
| `.gitignore` | Evita subir `node_modules`, `.wrangler` y archivos con credenciales. |

## Uso de IA

Usé Claude como asistente para preparar el código y la documentación. Yo ejecuté el proyecto, hice el login en mi cuenta de Cloudflare, desplegué el Worker y entregué el trabajo en la plataforma.
