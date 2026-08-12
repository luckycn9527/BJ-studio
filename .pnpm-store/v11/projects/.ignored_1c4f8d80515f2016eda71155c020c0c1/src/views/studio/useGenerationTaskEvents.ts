import type { GenerationTaskProgress } from '@/apis/studio/white-image'
import { useBrandStore } from '@/stores'
import { getToken } from '@/utils/auth'

/** SSE 连接确认事件名称。 */
const SSE_CONNECTED_EVENT = 'connected'
/** 任务进度事件名称。 */
const SSE_PROGRESS_EVENT = 'task-progress'
/** 初始重连等待时间。 */
const INITIAL_RECONNECT_DELAY_MS = 1_000
/** 最大重连等待时间。 */
const MAX_RECONNECT_DELAY_MS = 15_000
/** HTTP 成功状态下允许建立事件流。 */
const HTTP_OK_MIN = 200
/** HTTP 重定向前的成功状态上界。 */
const HTTP_OK_MAX = 300

/** SSE 推送的任务进度事件。 */
export interface GenerationTaskEvent extends GenerationTaskProgress {
  eventId: string
}

/** 任务事件连接生命周期回调。 */
interface TaskEventCallbacks {
  /** 服务端确认 SSE 已经可用。 */
  onConnected: () => void | Promise<void>
  /** 收到一条任务进度变化。 */
  onProgress: (event: GenerationTaskEvent) => void | Promise<void>
  /** 连接断开并即将进入重试。 */
  onDisconnected: () => void
}

/** 使用可携带 Bearer Token 和品牌请求头的 fetch 建立任务 SSE 连接。 */
export function useGenerationTaskEvents(callbacks: TaskEventCallbacks) {
  let controller: AbortController | undefined
  let stopped = true

  /** 启动一条用户级连接；内部自动重连，不为每个任务分别连接。 */
  function start() {
    stop()
    stopped = false
    void connectLoop()
  }

  /** 主动停止连接和后续重试。 */
  function stop() {
    stopped = true
    controller?.abort()
    controller = undefined
  }

  /** 持续连接并使用指数退避恢复临时网络故障。 */
  async function connectLoop() {
    let reconnectDelay = INITIAL_RECONNECT_DELAY_MS
    for (;;) {
      if (stopped) return
      controller = new AbortController()
      try {
        // 1、fetch 事件流可以携带项目现有 Bearer Token 和 X-Brand-Id，避免把令牌放进 URL。
        await consumeEventStream(controller.signal)
        reconnectDelay = INITIAL_RECONNECT_DELAY_MS
      } catch (error) {
        if (stopped || (error instanceof DOMException && error.name === 'AbortError')) return
      }

      // 2、断线期间由页面启用轻量轮询兜底，SSE 重连成功后再主动校准一次。
      callbacks.onDisconnected()
      await delay(reconnectDelay)
      reconnectDelay = Math.min(reconnectDelay * 2, MAX_RECONNECT_DELAY_MS)
    }
  }

  /** 建立并消费一次服务端事件流，直到断开或主动取消。 */
  async function consumeEventStream(signal: AbortSignal) {
    const token = getToken()
    const brandId = useBrandStore().currentBrandId
    if (!token || !brandId) throw new Error('缺少任务事件连接身份')
    const response = await fetch(taskEventUrl(), {
      method: 'GET',
      headers: {
        'Accept': 'text/event-stream',
        'Authorization': `Bearer ${token}`,
        'X-Brand-Id': brandId,
      },
      cache: 'no-store',
      signal,
    })
    if (response.status < HTTP_OK_MIN || response.status >= HTTP_OK_MAX || !response.body) {
      throw new Error(`任务事件连接失败：HTTP ${response.status}`)
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    for (;;) {
      if (stopped) return
      const { done, value } = await reader.read()
      if (done) throw new Error('任务事件连接已关闭')
      buffer += decoder.decode(value, { stream: true }).replaceAll('\r\n', '\n')
      const blocks = buffer.split('\n\n')
      buffer = blocks.pop() || ''
      for (const block of blocks) await handleBlock(block)
    }
  }

  /** 解析一条 SSE 协议消息并分发业务事件。 */
  async function handleBlock(block: string) {
    let eventName = ''
    const dataLines: string[] = []
    block.split('\n').forEach((line) => {
      if (line.startsWith('event:')) eventName = line.slice(6).trim()
      if (line.startsWith('data:')) dataLines.push(line.slice(5).trimStart())
    })
    if (eventName === SSE_CONNECTED_EVENT) {
      await callbacks.onConnected()
      return
    }
    if (eventName === SSE_PROGRESS_EVENT && dataLines.length) {
      await callbacks.onProgress(JSON.parse(dataLines.join('\n')) as GenerationTaskEvent)
    }
  }

  return { start, stop }
}

/** 根据 Axios 使用的同一 API 前缀构建 SSE 地址。 */
function taskEventUrl() {
  const baseUrl = import.meta.env.VITE_API_PREFIX ?? import.meta.env.VITE_API_BASE_URL ?? ''
  return `${String(baseUrl).replace(/\/$/, '')}/studio/tasks/events`
}

/** 等待下一次指数退避重连。 */
function delay(milliseconds: number) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds))
}
