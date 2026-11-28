import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { betterAuth } from 'better-auth'
import { jwt } from 'better-auth/plugins/jwt'
import { Pool } from 'pg'
import { config } from 'dotenv'

config()

const app = new Hono()

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
})

const auth = betterAuth({
  database: pool,
  basePath: "/auth",
  secret: process.env.BETTER_AUTH_SECRET!,
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      firstName: { type: "string", required: false },
      lastName: { type: "string", required: false },
      role: { type: "string", required: false },
      phone: { type: "string", required: false },
    },
    deleteUser: { enabled: true },
  },
  plugins: [jwt()],
  advanced: {
    database: {
      validateSchema: false,
    },
  },
})

async function initializeDatabase() {
  const ctx = await auth.$context
  if (typeof ctx.runMigrations === 'function') {
    await ctx.runMigrations()
  }
}

initializeDatabase().catch((err) => {
  console.error('Failed to initialize database:', err)
})

function forwardToAuth(c: any, path: string, method?: string, body: any = null) {
  const req = c.req.raw
  const m = method || req.method
  const url = new URL(req.url)
  url.pathname = path
  const headers = new Headers(req.headers)
  if (body !== null && m !== 'GET' && m !== 'HEAD') {
    headers.set('Content-Type', 'application/json')
  }
  const forwarded = new Request(url.toString(), {
    method: m,
    headers,
    body: m === 'GET' || m === 'HEAD' ? null : body !== null ? JSON.stringify(body) : req.body,
  })
  return auth.handler(forwarded)
}

app.all('/auth/*', async (c) => {
  const res = await auth.handler(c.req.raw)
  return new Response(res.body, res)
})

app.post('/register', async (c) => {
  const res = await forwardToAuth(c, '/auth/sign-up/email')
  return new Response(res.body, {
    status: res.status,
    headers: Object.fromEntries(res.headers.entries()),
  })
})

app.post('/login', async (c) => {
  const res = await forwardToAuth(c, '/auth/sign-in/email')
  return new Response(res.body, {
    status: res.status,
    headers: Object.fromEntries(res.headers.entries()),
  })
})

app.get('/user', async (c) => {
  const res = await forwardToAuth(c, '/auth/get-session')
  return new Response(res.body, {
    status: res.status,
    headers: Object.fromEntries(res.headers.entries()),
  })
})

app.put('/user', async (c) => {
  const res = await forwardToAuth(c, '/auth/update-user', 'POST')
  return new Response(res.body, {
    status: res.status,
    headers: Object.fromEntries(res.headers.entries()),
  })
})

app.delete('/user', async (c) => {
  const res = await forwardToAuth(c, '/auth/delete-user', 'POST', {})
  return new Response(res.body, {
    status: res.status,
    headers: Object.fromEntries(res.headers.entries()),
  })
})

app.get('/', (c) => {
  return c.json({ service: 'auth-service', endpoints: ['POST /register', 'POST /login', 'GET /user', 'PUT /user', 'DELETE /user'] })
})

serve({
  fetch: app.fetch,
  port: Number(process.env.PORT) || 3000,
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})
