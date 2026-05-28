import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { testConnection } from './db/index'
import chat from './routes/chat'

const app = new Hono()

// Middleware
app.use('*', logger())
app.use('/api/*', cors())

// Routes
app.get('/', (c) => c.text('考公选岗助手 API'))

app.get('/api/health', async (c) => {
  const dbConnected = await testConnection()
  return c.json({
    status: 'ok',
    version: '0.1.0',
    db: dbConnected ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  })
})

app.route('/api/chat', chat)

// Start server
const port = Number(process.env.PORT) || 3000
console.log(`Server is running on http://localhost:${port}`)

serve({
  fetch: app.fetch,
  port,
})

export default app
