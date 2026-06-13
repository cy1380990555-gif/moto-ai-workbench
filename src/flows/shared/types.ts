// ===== AI Workbench Shared Types =====

export type UserRole = 'executive' | 'manager' | 'store'

export interface User {
  id: string
  name: string
  role: UserRole
  avatar?: string
  department?: string
  storeName?: string
}

// ===== Chat Types =====
export type MessageRole = 'user' | 'assistant' | 'system'

export interface ChatMessage {
  id: string
  role: MessageRole
  content: string
  timestamp: Date
  resultCards?: ResultCard[]
}

export type ResultCardType = 'data-table' | 'chart' | 'form' | 'status' | 'action' | 'kpi'

export interface ResultCard {
  id: string
  type: ResultCardType
  title: string
  data: Record<string, unknown>
  actions?: CardAction[]
}

export interface CardAction {
  id: string
  label: string
  variant: 'primary' | 'secondary' | 'destructive' | 'ghost'
  icon?: string
}

// ===== Insight Panel Types =====
export interface InsightItem {
  id: string
  type: 'metric' | 'alert' | 'suggestion'
  title: string
  description: string
  severity?: 'info' | 'warning' | 'critical'
  value?: string
  change?: number
  timestamp: Date
}

// ===== Morning Brief Types =====
export interface MorningBrief {
  id: string
  role: UserRole
  date: string
  summary: string
  kpis: KPIItem[]
  anomalies: AnomalyItem[]
  actions: ActionItem[]
}

export interface KPIItem {
  id: string
  name: string
  value: string
  change: number
  unit: string
  trend: 'up' | 'down' | 'stable'
  category: string
}

export interface AnomalyItem {
  id: string
  title: string
  description: string
  severity: 'warning' | 'critical'
  domain: string
  affectedStores?: string[]
  suggestion: string
}

export interface ActionItem {
  id: string
  title: string
  description: string
  priority: 'high' | 'medium' | 'low'
  status: 'pending' | 'confirmed' | 'skipped'
  domain: string
}

// ===== Business Ops Types =====
export interface SalesQuery {
  region: string
  period: string
  stores: StoreSalesData[]
}

export interface StoreSalesData {
  storeName: string
  salesVolume: number
  revenue: number
  growth: number
  topModel: string
}

export interface CampaignDraft {
  id: string
  name: string
  type: string
  dateRange: string
  targetStores: string[]
  budget: number
  description: string
  status: 'draft' | 'pending' | 'approved'
}

export interface WorkOrder {
  id: string
  orderNo: string
  customerName: string
  motorcycleModel: string
  issue: string
  status: 'pending' | 'diagnosing' | 'repairing' | 'completed'
  priority: 'normal' | 'high' | 'urgent'
  assignee?: string
  createdAt: Date
  aiDiagnosis?: string
}

// ===== Agent Monitor Types =====
export type AgentType = 'sentiment' | 'inventory' | 'workorder' | 'content' | 'leads'
export type AgentStatus = 'running' | 'paused' | 'error' | 'idle'

export interface Agent {
  id: string
  name: string
  type: AgentType
  status: AgentStatus
  lastEvent: string
  lastEventTime: Date
  todayActions: number
  successRate: number
  description: string
}

export interface AgentEvent {
  id: string
  agentId: string
  type: 'action' | 'alert' | 'decision' | 'error'
  title: string
  description: string
  timestamp: Date
  autoResolved: boolean
}

// ===== Sidebar Types =====
export interface SidebarItem {
  id: string
  label: string
  icon: string
  domain: string
  badge?: number
}

export interface ChatHistoryItem {
  id: string
  title: string
  date: string
  group: 'today' | 'yesterday' | 'past'
}
