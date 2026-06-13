/**
 * Chat Zustand store
 * Manages conversation state, SSE streaming, and thread history
 */
import { create } from 'zustand'
import type { ChatMessage } from '@/flows/shared/types'

interface ChatState {
  // Current conversation
  messages: ChatMessage[]
  threadId: string | null
  activeDomain: string

  // Streaming state
  isStreaming: boolean
  streamingMsgId: string | null
  streamingText: string

  // UI state
  sidebarCollapsed: boolean
  showInsights: boolean

  // Actions
  sendMessage: (text: string) => void
  appendStreamChunk: (chunk: string) => void
  startStream: (threadId: string) => void
  endStream: () => void
  setMessages: (messages: ChatMessage[]) => void
  setThreadId: (id: string | null) => void
  setActiveDomain: (domain: string) => void
  toggleSidebar: () => void
  toggleInsights: () => void
  newChat: () => void
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  threadId: null,
  activeDomain: 'workbench',
  isStreaming: false,
  streamingMsgId: null,
  streamingText: '',
  sidebarCollapsed: false,
  showInsights: true,

  sendMessage: (text: string) => {
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date(),
    }

    // Prepare empty AI message for streaming
    const aiMsg: ChatMessage = {
      id: `msg-${Date.now() + 1}`,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
    }

    set((state) => ({
      messages: [...state.messages, userMsg, aiMsg],
      streamingMsgId: aiMsg.id,
      streamingText: '',
      isStreaming: true,
    }))
  },

  appendStreamChunk: (chunk: string) => {
    set((state) => {
      if (!state.streamingMsgId) return state
      const newText = state.streamingText + chunk
      const messages = state.messages.map((m) =>
        m.id === state.streamingMsgId
          ? { ...m, content: newText }
          : m
      )
      return { messages, streamingText: newText }
    })
  },

  startStream: (threadId: string) => {
    set({ threadId })
  },

  endStream: () => {
    set({
      isStreaming: false,
      streamingMsgId: null,
      streamingText: '',
    })
  },

  setMessages: (messages) => set({ messages }),
  setThreadId: (id) => set({ threadId: id }),
  setActiveDomain: (domain) => set({ activeDomain: domain }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  toggleInsights: () => set((s) => ({ showInsights: !s.showInsights })),

  newChat: () => set({
    messages: [],
    threadId: null,
    isStreaming: false,
    streamingMsgId: null,
    streamingText: '',
  }),
}))
