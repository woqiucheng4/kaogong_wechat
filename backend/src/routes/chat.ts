import { Hono } from 'hono'
import { streamText } from 'hono/streaming'
import { streamChat } from '../services/deepseek'

const chat = new Hono()

chat.post('/stream', async (c) => {
  try {
    const { message } = await c.req.json()

    if (!message || typeof message !== 'string') {
      return c.json({ error: 'message field is required' }, 400)
    }

    const stream = await streamChat([
      { role: 'system', content: '你是一个考公选岗助手，帮助用户分析公务员岗位。' },
      { role: 'user', content: message },
    ])

    return streamText(c, async (streamWriter) => {
      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || ''
        if (content) {
          await streamWriter.write(`data: ${JSON.stringify({ content })}\n\n`)
        }
      }
      await streamWriter.write('data: [DONE]\n\n')
    })
  } catch (error) {
    const errMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('Chat stream error:', errMessage)
    return c.json({ error: errMessage }, 500)
  }
})

chat.get('/test', (c) => c.json({ message: 'chat route is working' }))

export default chat
