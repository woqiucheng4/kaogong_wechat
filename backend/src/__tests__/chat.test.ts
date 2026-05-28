import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock the deepseek service
vi.mock('../services/deepseek', () => ({
  streamChat: vi.fn(),
}))

// Mock db module
vi.mock('../db/index', () => ({
  testConnection: vi.fn().mockResolvedValue(true),
  db: {},
}))

import app from '../index'
import { streamChat } from '../services/deepseek'

const mockedStreamChat = vi.mocked(streamChat)

describe('Chat Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('GET /api/chat/test', () => {
    it('should return chat route working message', async () => {
      const res = await app.request('/api/chat/test')
      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.message).toBeDefined()
    })
  })

  describe('POST /api/chat/stream', () => {
    it('should return SSE formatted stream response', async () => {
      // Create a mock async generator that yields chunks
      async function* mockStream() {
        yield { choices: [{ delta: { content: '你好' } }] }
        yield { choices: [{ delta: { content: '世界' } }] }
      }

      mockedStreamChat.mockResolvedValue(mockStream() as any)

      const res = await app.request('/api/chat/stream', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message: '你好' }),
      })

      expect(res.status).toBe(200)
      const text = await res.text()
      // Should contain SSE data lines
      expect(text).toContain('data: ')
    })

    it('should send [DONE] marker at end of stream', async () => {
      async function* mockStream() {
        yield { choices: [{ delta: { content: 'test' } }] }
      }

      mockedStreamChat.mockResolvedValue(mockStream() as any)

      const res = await app.request('/api/chat/stream', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message: 'test' }),
      })

      const text = await res.text()
      expect(text).toContain('data: [DONE]')
    })

    it('should return 400 when message is missing', async () => {
      const res = await app.request('/api/chat/stream', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({}),
      })

      expect(res.status).toBe(400)
      const json = await res.json()
      expect(json.error).toBeDefined()
    })

    it('should return 500 when API key is not configured', async () => {
      mockedStreamChat.mockRejectedValue(new Error('DEEPSEEK_API_KEY not configured'))

      const res = await app.request('/api/chat/stream', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message: 'test' }),
      })

      expect(res.status).toBe(500)
      const json = await res.json()
      expect(json.error).toBeDefined()
    })
  })
})
