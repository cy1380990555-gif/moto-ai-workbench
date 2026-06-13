/**
 * Agent Zustand store
 * Manages AI agent monitoring state
 */
import { create } from 'zustand'
import type { Agent, AgentEvent, AgentStatus } from '@/flows/shared/types'

interface AgentState {
  agents: Agent[]
  selectedAgentId: string | null
  events: AgentEvent[]

  // Actions
  setSelectedAgent: (id: string) => void
  setAgentStatus: (id: string, status: AgentStatus) => void
  pauseAgent: (id: string) => void
  resumeAgent: (id: string) => void
  restartAgent: (id: string) => void
  setAgents: (agents: Agent[]) => void
  setEvents: (events: AgentEvent[]) => void
}

export const useAgentStore = create<AgentState>((set) => ({
  agents: [],
  selectedAgentId: null,
  events: [],

  setSelectedAgent: (id) => set({ selectedAgentId: id }),

  setAgentStatus: (id, status) => set((state) => ({
    agents: state.agents.map((a) =>
      a.id === id ? { ...a, status } : a
    ),
  })),

  pauseAgent: (id) => set((state) => ({
    agents: state.agents.map((a) =>
      a.id === id ? { ...a, status: 'paused' as AgentStatus } : a
    ),
  })),

  resumeAgent: (id) => set((state) => ({
    agents: state.agents.map((a) =>
      a.id === id ? { ...a, status: 'running' as AgentStatus } : a
    ),
  })),

  restartAgent: (id) => set((state) => ({
    agents: state.agents.map((a) =>
      a.id === id ? { ...a, status: 'running' as AgentStatus, lastEvent: 'Agent 已重启', lastEventTime: new Date() } : a
    ),
  })),

  setAgents: (agents) => set({ agents, selectedAgentId: agents[0]?.id || null }),
  setEvents: (events) => set({ events }),
}))
