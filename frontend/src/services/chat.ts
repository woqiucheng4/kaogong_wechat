import Taro from '@tarojs/taro'

const API_BASE_URL = 'http://localhost:3000'

interface StreamCallbacks {
  onMessage: (content: string) => void
  onDone: () => void
  onError: (error: Error) => void
}

export function streamChat(message: string, callbacks: StreamCallbacks) {
  const task = Taro.request({
    url: `${API_BASE_URL}/api/chat/stream`,
    method: 'POST',
    data: { message },
    enableChunked: true,
    header: {
      'content-type': 'application/json',
    },
  })

  let buffer = ''

  task.onChunkReceived((res) => {
    try {
      const text = new TextDecoder().decode(res.data)
      buffer += text

      // Parse SSE format
      const lines = buffer.split('\n')
      buffer = lines.pop() || '' // Keep incomplete line

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6).trim()
          if (data === '[DONE]') {
            callbacks.onDone()
            return
          }
          try {
            const parsed = JSON.parse(data)
            if (parsed.content) {
              callbacks.onMessage(parsed.content)
            }
          } catch {
            // Ignore parse errors for non-JSON data lines
          }
        }
      }
    } catch (error) {
      callbacks.onError(error as Error)
    }
  })

  return task
}
