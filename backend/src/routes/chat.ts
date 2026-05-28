import { Hono } from 'hono'

const chat = new Hono()

chat.get('/test', (c) => c.json({ message: 'chat route placeholder' }))

export default chat
