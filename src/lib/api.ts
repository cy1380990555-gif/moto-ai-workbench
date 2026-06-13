/**
 * API client for MotoAI backend server
 * Handles SSE streaming, chat history, and agent endpoints
 */

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3099'

// ===== Types =====
export interface ChatStreamCallbacks {
  onStart?: (threadId: string) => void
  onText?: (chunk: string) => void
  onDone?: (messageId: string) => void
  onError?: (error: string) => void
}

export interface ChatThread {
  id: string
  title: string
  domain: string
  messageCount: number
  createdAt: string
  updatedAt: string
}

export interface ChatThreadDetail {
  id: string
  title: string
  domain: string
  messages: {
    id: string
    role: string
    content: string
    resultCards?: unknown
    createdAt: string
  }[]
}

// ===== Chat API =====

/**
 * Send a message and stream the AI response via SSE
 */
export async function streamChat(
  message: string,
  threadId: string | null,
  callbacks: ChatStreamCallbacks,
  domain = 'workbench',
  signal?: AbortSignal
): Promise<void> {
  try {
    const response = await fetch(`${API_BASE}/api/chat/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, threadId, domain }),
      signal,
    })

    if (!response.ok) {
      callbacks.onError?.(`Server error: ${response.status}`)
      return
    }

    const reader = response.body!.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    let currentEvent = 'text'

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed) {
          currentEvent = 'text'
          continue
        }

        if (trimmed.startsWith('event: ')) {
          currentEvent = trimmed.slice(7)
          continue
        }

        if (trimmed.startsWith('data: ')) {
          try {
            const parsed = JSON.parse(trimmed.slice(6))
            switch (currentEvent) {
              case 'start':
                callbacks.onStart?.(parsed.threadId)
                break
              case 'text':
                callbacks.onText?.(parsed.content)
                break
              case 'done':
                callbacks.onDone?.(parsed.messageId)
                break
              case 'error':
                callbacks.onError?.(parsed.error)
                break
            }
          } catch {
            // Skip malformed JSON
          }
        }
      }
    }
  } catch (error: unknown) {
    if (error instanceof Error && error.name !== 'AbortError') {
      callbacks.onError?.(error.message)
    }
  }
}

/**
 * Fetch chat history (thread list)
 */
export async function fetchChatHistory(): Promise<ChatThread[]> {
  const res = await fetch(`${API_BASE}/api/chat/history`)
  if (!res.ok) throw new Error(`Failed to fetch chat history: ${res.status}`)
  return res.json()
}

/**
 * Fetch thread detail with messages
 */
export async function fetchThread(threadId: string): Promise<ChatThreadDetail> {
  const res = await fetch(`${API_BASE}/api/chat/${threadId}`)
  if (!res.ok) throw new Error(`Failed to fetch thread: ${res.status}`)
  return res.json()
}

// ===== Health Check =====

export async function checkHealth(): Promise<{ status: string; version: string }> {
  const res = await fetch(`${API_BASE}/api/health`)
  if (!res.ok) throw new Error(`Server unhealthy: ${res.status}`)
  return res.json()
}

// ===== Morning Brief =====

export interface BriefResponse {
  id: string
  role: string
  date: string
  summary: string
  kpis: Array<{
    id: string; name: string; value: string; change: number
    unit: string; trend: string; category: string
  }>
  anomalies: Array<{
    id: string; title: string; description: string
    severity: string; domain: string; suggestion: string
    affectedStores?: string[]
  }>
  actions: Array<{
    id: string; title: string; description: string
    priority: string; status: string; domain: string
  }>
}

export async function fetchMorningBrief(role = 'manager'): Promise<BriefResponse> {
  const res = await fetch(`${API_BASE}/api/brief/today?role=${role}`)
  if (!res.ok) throw new Error(`Failed to fetch brief: ${res.status}`)
  return res.json()
}

// ===== Agents =====

export interface AgentResponse {
  id: string
  name: string
  type: string
  status: string
  config: Record<string, unknown> | null
  lastEvent: string
  lastEventTime: string
  todayActions: number
  successRate: number
  events: Array<{
    id: string; agentId: string; type: string
    title: string; description: string | null
    timestamp: string; autoResolved: boolean
  }>
}

export async function fetchAgents(): Promise<AgentResponse[]> {
  const res = await fetch(`${API_BASE}/api/agents`)
  if (!res.ok) throw new Error(`Failed to fetch agents: ${res.status}`)
  return res.json()
}

export async function updateAgentStatus(agentId: string, status: string): Promise<{ id: string; status: string }> {
  const res = await fetch(`${API_BASE}/api/agents/${agentId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  })
  if (!res.ok) throw new Error(`Failed to update agent: ${res.status}`)
  return res.json()
}

// ===== Inventory =====

export interface InventoryAlertsResponse {
  total: number
  byModel: Record<string, Array<{
    id: string; storeName: string; skuName: string; model: string
    color: string; quantity: number; safetyStock: number
    gap: number; suggestedRestock: number
  }>>
  items: Array<{
    id: string; storeName: string; skuName: string; model: string
    color: string; quantity: number; safetyStock: number
    gap: number; suggestedRestock: number
  }>
}

export async function fetchInventoryAlerts(): Promise<InventoryAlertsResponse> {
  const res = await fetch(`${API_BASE}/api/inventory/alerts`)
  if (!res.ok) throw new Error(`Failed to fetch inventory alerts: ${res.status}`)
  return res.json()
}
