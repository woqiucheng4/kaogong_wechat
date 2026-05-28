import { View, Text, Button } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState } from 'react'
import { streamChat } from '../../services/chat'
import './index.scss'

export default function Index() {
  const [response, setResponse] = useState('')
  const [loading, setLoading] = useState(false)

  const handleTestChat = () => {
    setResponse('')
    setLoading(true)
    streamChat('你好，请简单介绍一下自己', {
      onMessage: (content) => setResponse((prev) => prev + content),
      onDone: () => setLoading(false),
      onError: (error) => {
        setResponse(`错误: ${error.message}`)
        setLoading(false)
      },
    })
  }

  const handleTestHealth = async () => {
    try {
      const res = await Taro.request({
        url: 'http://localhost:3000/api/health',
        method: 'GET',
      })
      Taro.showModal({
        title: 'API 健康检查',
        content: JSON.stringify(res.data, null, 2),
        showCancel: false,
      })
    } catch {
      Taro.showToast({ title: '请求失败', icon: 'error' })
    }
  }

  return (
    <View className='index'>
      <Text className='title'>考公选岗助手</Text>
      <Text className='subtitle'>技术验证页面</Text>
      <Button onClick={handleTestHealth}>测试 API 连接</Button>
      <Button onClick={handleTestChat} disabled={loading}>
        {loading ? '生成中...' : '测试 DeepSeek 流式调用'}
      </Button>
      {response && (
        <View className='response'>
          <Text>{response}</Text>
        </View>
      )}
    </View>
  )
}
