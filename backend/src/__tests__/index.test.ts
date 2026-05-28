import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock the db module before importing app
vi.mock('../db/index', () => ({
  testConnection: vi.fn(),
  db: {},
}))

// Mock deepseek service to avoid OpenAI client instantiation
vi.mock('../services/deepseek', () => ({
  streamChat: vi.fn(),
}))

import app from '../index'
import { testConnection } from '../db/index'

const mockedTestConnection = vi.mocked(testConnection)

describe('API Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('GET /', () => {
    it('should return welcome text', async () => {
      const res = await app.request('/')
      expect(res.status).toBe(200)
      const text = await res.text()
      expect(text).toContain('考公选岗助手')
    })
  })

  describe('GET /api/health', () => {
    it('should return ok status with timestamp', async () => {
      mockedTestConnection.mockResolvedValue(true)
      const res = await app.request('/api/health')
      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.status).toBe('ok')
      expect(json.timestamp).toBeDefined()
      // Verify timestamp is valid ISO string
      expect(() => new Date(json.timestamp)).not.toThrow()
    })

    it('should return db connected when database is available', async () => {
      mockedTestConnection.mockResolvedValue(true)
      const res = await app.request('/api/health')
      const json = await res.json()
      expect(json.db).toBe('connected')
    })

    it('should return db disconnected when database is unavailable', async () => {
      mockedTestConnection.mockResolvedValue(false)
      const res = await app.request('/api/health')
      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.db).toBe('disconnected')
    })
  })
})
