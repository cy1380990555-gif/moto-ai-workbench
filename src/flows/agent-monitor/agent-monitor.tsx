import { useState, useEffect } from 'react'
import {
  ArrowLeft, Globe, Package, Wrench, FileText, UserCheck,
  Play, Pause, AlertCircle, CheckCircle2, Clock, RefreshCw,
  ChevronRight, Sparkles, Activity, Zap, Shield,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { useRealtimeTicker } from '@/hooks/use-animations'
import { fetchAgents, updateAgentStatus } from '@/lib/api'
import type { Agent, AgentEvent, AgentType, AgentStatus } from '../shared/types'
import { mockAgents, mockAgentEvents } from '../shared/mock-data'

// ===== AGENT TYPE CONFIG =====
const agentConfig: Record<AgentType, { icon: React.ElementType; color: string; bgColor: string }> = {
  sentiment: { icon: Globe, color: 'text-blue-500', bgColor: 'bg-blue-50' },
  inventory: { icon: Package, color: 'text-emerald-500', bgColor: 'bg-emerald-50' },
  workorder: { icon: Wrench, color: 'text-amber-500', bgColor: 'bg-amber-50' },
  content: { icon: FileText, color: 'text-purple-500', bgColor: 'bg-purple-50' },
  leads: { icon: UserCheck, color: 'text-pink-500', bgColor: 'bg-pink-50' },
}

// ===== STATUS CONFIG =====
const statusConfig: Record<AgentStatus, { label: string; color: string; dot: string }> = {
  running: { label: '运行中', color: 'text-green-600', dot: 'bg-green-500' },
  paused: { label: '已暂停', color: 'text-amber-600', dot: 'bg-amber-500' },
  error: { label: '异常', color: 'text-red-500', dot: 'bg-red-500' },
  idle: { label: '空闲', color: 'text-muted-foreground', dot: 'bg-muted-foreground' },
}

// ===== EVENT TYPE CONFIG =====
const eventTypeConfig: Record<string, { icon: React.ElementType; color: string }> = {
  action: { icon: Zap, color: 'text-blue-500' },
  alert: { icon: AlertCircle, color: 'text-amber-500' },
  decision: { icon: Shield, color: 'text-emerald-500' },
  error: { icon: AlertCircle, color: 'text-red-500' },
}

// ===== LIVE COUNTER =====
function LiveCounter({ base, active }: { base: number; active: boolean }) {
  const value = useRealtimeTicker(base, 4000, active ? 1 : 0)
  return <span className="tabular-nums">{value}</span>
}

// ===== AGENT STATUS CARD =====
function AgentStatusCard({
  agent,
  isSelected,
  onClick,
}: {
  agent: Agent
  isSelected: boolean
  onClick: () => void
}) {
  const config = agentConfig[agent.type]
  const status = statusConfig[agent.status]
  const Icon = config.icon

  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full text-left rounded-xl border p-4 transition-all',
        isSelected
          ? 'border-primary/20 bg-accent/30 shadow-sm'
          : 'border-border/50 hover:border-border hover:bg-muted/20'
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg', config.bgColor)}>
          <Icon className={cn('h-5 w-5', config.color)} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium text-foreground">{agent.name}</h4>
            <div className="flex items-center gap-1.5">
              <div className={cn('h-2 w-2 rounded-full', status.dot, agent.status === 'running' && 'animate-pulse')} />
              <span className={cn('text-[10px] font-medium', status.color)}>{status.label}</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{agent.lastEvent}</p>
          <div className="flex items-center gap-4 mt-3">
            <div className="flex items-center gap-1">
              <Activity className="h-3 w-3 text-muted-foreground" />
              <span className="text-[10px] text-muted-foreground">今日 <LiveCounter base={agent.todayActions} active={agent.status === 'running'} /> 次</span>
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3 text-muted-foreground" />
              <span className="text-[10px] text-muted-foreground">成功率 {agent.successRate}%</span>
            </div>
          </div>
        </div>
      </div>
    </button>
  )
}

// ===== AGENT DETAIL =====
function AgentDetail({
  agent,
  events,
  onPause,
  onResume,
  onRestart,
}: {
  agent: Agent
  events: AgentEvent[]
  onPause: (id: string) => void
  onResume: (id: string) => void
  onRestart: (id: string) => void
}) {
  const config = agentConfig[agent.type]
  const status = statusConfig[agent.status]
  const Icon = config.icon
  const agentEvents = events.filter((e) => e.agentId === agent.id)

  return (
    <div className="space-y-6">
      {/* Agent Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={cn('flex h-12 w-12 items-center justify-center rounded-xl', config.bgColor)}>
            <Icon className={cn('h-6 w-6', config.color)} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">{agent.name}</h3>
            <p className="text-xs text-muted-foreground">{agent.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {agent.status === 'error' && (
            <Button size="sm" variant="destructive" className="text-xs gap-1" onClick={() => onRestart(agent.id)}>
              <RefreshCw className="h-3.5 w-3.5" /> 重启
            </Button>
          )}
          {agent.status === 'running' && (
            <Button size="sm" variant="outline" className="text-xs gap-1" onClick={() => onPause(agent.id)}>
              <Pause className="h-3.5 w-3.5" /> 暂停
            </Button>
          )}
          {agent.status === 'paused' && (
            <Button size="sm" variant="outline" className="text-xs gap-1" onClick={() => onResume(agent.id)}>
              <Play className="h-3.5 w-3.5" /> 恢复
            </Button>
          )}
        </div>
      </div>

      {/* Status feedback banner */}
      {agent.status === 'error' && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-100">
          <AlertCircle className="h-4 w-4 text-red-500 shrink-0" />
          <p className="text-xs text-red-700">{agent.lastEvent}</p>
        </div>
      )}
      {agent.status === 'paused' && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-50 border border-amber-100">
          <Clock className="h-4 w-4 text-amber-500 shrink-0" />
          <p className="text-xs text-amber-700">Agent 已暂停，点击「恢复」继续运行</p>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="border-border/50">
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold text-foreground tabular-nums">
              <LiveCounter base={agent.todayActions} active={agent.status === 'running'} />
            </p>
            <p className="text-[10px] text-muted-foreground mt-0.5">今日操作数</p>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold text-foreground">{agent.successRate}%</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">成功率</p>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold text-foreground">{agentEvents.filter((e) => !e.autoResolved).length}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">待人工处理</p>
          </CardContent>
        </Card>
      </div>

      {/* Performance Bar */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-muted-foreground">成功率</span>
          <span className={cn('text-xs font-medium', agent.successRate > 90 ? 'text-green-600' : agent.successRate > 80 ? 'text-amber-600' : 'text-red-500')}>
            {agent.successRate}%
          </span>
        </div>
        <Progress value={agent.successRate} className="h-2" />
      </div>

      <Separator />

      {/* Event Timeline */}
      <div>
        <h4 className="text-sm font-medium text-foreground mb-3">最近事件</h4>
        <div className="space-y-3">
          {agentEvents.length === 0 && (
            <p className="text-xs text-muted-foreground text-center py-6">暂无事件记录</p>
          )}
          {agentEvents.map((event) => {
            const evtConfig = eventTypeConfig[event.type]
            const EvtIcon = evtConfig.icon
            return (
              <div key={event.id} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className={cn('flex h-7 w-7 items-center justify-center rounded-full bg-muted', event.autoResolved && 'opacity-60')}>
                    <EvtIcon className={cn('h-3.5 w-3.5', evtConfig.color)} />
                  </div>
                  <div className="w-px flex-1 bg-border mt-1" />
                </div>
                <div className="flex-1 pb-4">
                  <div className="flex items-center gap-2">
                    <p className={cn('text-sm font-medium', event.autoResolved && 'text-muted-foreground')}>
                      {event.title}
                    </p>
                    {event.autoResolved && (
                      <Badge variant="secondary" className="text-[9px]">自动处理</Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{event.description}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <Clock className="h-3 w-3 text-muted-foreground/50" />
                    <span className="text-[10px] text-muted-foreground/70">
                      {event.timestamp.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  {!event.autoResolved && (
                    <div className="flex gap-2 mt-2">
                      <Button size="sm" variant="outline" className="text-xs h-7">
                        查看详情
                      </Button>
                      <Button size="sm" variant="ghost" className="text-xs h-7 text-muted-foreground">
                        标记已处理
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ===== MAIN COMPONENT =====
export default function AgentMonitor({ onBack }: { onBack: () => void }) {
  const [selectedAgentId, setSelectedAgentId] = useState<string>(mockAgents[0].id)
  const [agents, setAgents] = useState<Agent[]>(mockAgents)
  const [events, setEvents] = useState<AgentEvent[]>(mockAgentEvents)
  const selectedAgent = agents.find((a) => a.id === selectedAgentId) || agents[0]

  // Fetch agents from backend on mount
  useEffect(() => {
    fetchAgents()
      .then((data) => {
        const mapped: Agent[] = data.map((a) => ({
          id: a.id,
          name: a.name,
          type: a.type as Agent['type'],
          status: a.status as AgentStatus,
          lastEvent: a.lastEvent,
          lastEventTime: new Date(a.lastEventTime),
          todayActions: a.todayActions,
          successRate: a.successRate,
          description: a.config ? JSON.stringify(a.config) : '',
        }))
        if (mapped.length > 0) {
          setAgents(mapped)
          setSelectedAgentId(mapped[0].id)
        }

        // Map real events from API response
        const mappedEvents: AgentEvent[] = data.flatMap((a) =>
          (a.events || []).map((e) => ({
            id: e.id,
            agentId: e.agentId,
            type: e.type as AgentEvent['type'],
            title: e.title,
            description: e.description || '',
            timestamp: new Date(e.timestamp),
            autoResolved: e.autoResolved,
          }))
        )
        if (mappedEvents.length > 0) {
          setEvents(mappedEvents)
        }
      })
      .catch(() => {
        // Fall back to mock data (already set as default)
      })
  }, [])

  // Agent control handlers — update both local state and backend
  const handlePause = async (id: string) => {
    setAgents((prev) => prev.map((a) =>
      a.id === id ? { ...a, status: 'paused' as const, lastEvent: 'Agent 已手动暂停运行' } : a
    ))
    try { await updateAgentStatus(id, 'paused') } catch { /* silent */ }
  }
  const handleResume = async (id: string) => {
    setAgents((prev) => prev.map((a) =>
      a.id === id ? { ...a, status: 'running' as const, lastEvent: 'Agent 已恢复运行' } : a
    ))
    try { await updateAgentStatus(id, 'running') } catch { /* silent */ }
  }
  const handleRestart = async (id: string) => {
    setAgents((prev) => prev.map((a) =>
      a.id === id ? { ...a, status: 'running' as const, successRate: Math.min(a.successRate + 5, 100), lastEvent: 'Agent 已重启，正在重新连接服务...' } : a
    ))
    try { await updateAgentStatus(id, 'running') } catch { /* silent */ }
  }

  // Summary stats
  const runningCount = agents.filter((a) => a.status === 'running').length
  const errorCount = agents.filter((a) => a.status === 'error').length
  const totalActions = agents.reduce((sum, a) => sum + a.todayActions, 0)

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h2 className="text-lg font-semibold text-foreground">Agent 监控面板</h2>
            <p className="text-xs text-muted-foreground">实时查看所有 AI Agent 运行状态</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="secondary" className="text-xs gap-1">
            <div className="h-2 w-2 rounded-full bg-green-500" />
            {runningCount} 运行中
          </Badge>
          {errorCount > 0 && (
            <Badge variant="destructive" className="text-xs gap-1">
              <AlertCircle className="h-3 w-3" />
              {errorCount} 异常
            </Badge>
          )}
          <Badge variant="outline" className="text-xs">
            今日 {totalActions} 次操作
          </Badge>
        </div>
      </div>

      <div className="flex flex-1 min-h-0">
        {/* Agent List */}
        <div className="w-80 border-r border-border">
          <ScrollArea className="h-full">
            <div className="p-4 space-y-2">
              {agents.map((agent, i) => (
                <div
                  key={agent.id}
                  className="animate-in fade-in slide-in-from-left-2"
                  style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'backwards' }}
                >
                  <AgentStatusCard
                    agent={agent}
                    isSelected={agent.id === selectedAgentId}
                    onClick={() => setSelectedAgentId(agent.id)}
                  />
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Agent Detail */}
        <ScrollArea className="flex-1">
          <div className="max-w-2xl mx-auto px-6 py-6">
            <AgentDetail
              agent={selectedAgent}
              events={events}
              onPause={handlePause}
              onResume={handleResume}
              onRestart={handleRestart}
            />
          </div>
        </ScrollArea>
      </div>
    </div>
  )
}
