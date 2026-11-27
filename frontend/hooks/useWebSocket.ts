'use client'

import { useEffect, useRef, useState } from 'react'
import { Task } from '@/lib/api'

export function useWebSocket() {
  const ws = useRef<WebSocket | null>(null)
  const [lastEvent, setLastEvent] = useState<{
    type: 'task_created' | 'task_updated' | 'task_deleted'
    task?: Task
    taskId?: number
  } | null>(null)

  useEffect(() => {
    // Connect to WebSocket
    ws.current = new WebSocket('ws://localhost:8000/ws/tasks')

    ws.current.onopen = () => {
      console.log('✅ WebSocket connected')
    }

    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data)
      console.log('📨 Received:', data)
      setLastEvent(data)
    }

    ws.current.onclose = () => {
      console.log('❌ WebSocket disconnected')
    }

    // Cleanup on unmount
    return () => {
      ws.current?.close()
    }
  }, [])

  return lastEvent
}
