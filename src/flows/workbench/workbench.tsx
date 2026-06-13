import { useState, useRef, useEffect, useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import {
  Home, Megaphone, TrendingUp, Wrench, Users, BarChart3, Bot,
  Plus, PanelLeftClose, PanelLeft, Send, Square,
  Copy, RotateCcw, ThumbsUp, ThumbsDown, ChevronRight,
  AlertTriangle, AlertCircle, Lightbulb, TrendingDown, Minus,
  Sparkles, Calendar, Package, Globe,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { useChatStore } from '@/stores/chatStore'
import { streamChat } from '@/lib/api'
import { SalesTrendChart, StoreCompareChart, DistributionChart, generateSalesTrend, generateStoreCompare, generateModelDistribution } from '@/components/charts'
import type { ChatMessage, InsightItem, ResultCard, ChatHistoryItem, SidebarItem } from '../shared/types'
import {
  currentUser, sidebarDomains, chatHistory,
  mockMessages, emptyMessages, suggestionChips, mockInsights,
} from '../shared/mock-data'

// ===== ICON MAP =====
const iconMap: Record<string, React.ElementType> = {
  Home, Megaphone, TrendingUp, Wrench, Users, BarChart3, Bot,
  Calendar, Package, Globe,
}

// ===== DOMAIN GUIDANCE =====
const domainGuidance: Record<string, { title: string; desc: string; suggestions: string[] }> = {
  marketing: {
    title: '营销助手',
    desc: 'AI 驱动的内容创作、热点追踪和舆情监控',
    suggestions: ['生成今日热点内容', '分析近7天舆情趋势', '创作XX300种草文案'],
  },
  sales: {
    title: '销售助手',
    desc: '渠道管理、订单追踪和销售数据分析',
    suggestions: ['查看本月销售概览', '分析门店业绩排名', '生成下季度销售预测'],
  },
  service: {
    title: '售后助手',
    desc: '工单管理、备件库存和客户满意度追踪',
    suggestions: ['查看今日待处理工单', '分析售后满意度趋势', '检查备件库存预警'],
  },
  operations: {
    title: '运营助手',
    desc: '用户运营、社区管理和渠道运营分析',
    suggestions: ['查看用户活跃度报告', '生成社区运营周报', '分析渠道运营效率'],
  },
  decision: {
    title: '决策助手',
    desc: 'Chat BI 自然语言数据查询和智能分析',
    suggestions: ['对比各区Q2业绩', '预测下月销量走势', '生成管理层周报'],
  },
  agents: {
    title: 'Agent 监控',
    desc: '查看所有 AI Agent 运行状态和事件',
    suggestions: ['查看异常 Agent', '分析 Agent 效率', '配置 Agent 策略'],
  },
}

// ===== SIDEBAR =====
function Sidebar({
  collapsed,
  onToggle,
  activeDomain,
  onDomainChange,
  onNewChat,
  onSelectHistory,
  selectedHistoryId,
  clearedBadges,
}: {
  collapsed: boolean
  onToggle: () => void
  activeDomain: string
  onDomainChange: (domain: string) => void
  onNewChat: () => void
  onSelectHistory: (id: string) => void
  selectedHistoryId?: string
  clearedBadges: Set<string>
}) {
  return (
    <div
      className={cn(
        'flex flex-col h-full border-r border-border bg-muted/30 transition-all duration-200',
        collapsed ? 'w-14' : 'w-60'
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-3">
        {!collapsed && (
          <span className="text-sm font-semibold text-foreground">MotoAI</span>
        )}
        <Button variant="ghost" size="icon" onClick={onToggle} className="h-8 w-8">
          {collapsed ? <PanelLeft className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </Button>
      </div>

      {/* New Chat */}
      <div className="px-2 mb-2">
        <Button
          variant="outline"
          className={cn('w-full justify-start gap-2', collapsed && 'justify-center px-0')}
          onClick={onNewChat}
        >
          <Plus className="h-4 w-4" />
          {!collapsed && <span className="text-sm">新对话</span>}
        </Button>
      </div>

      {/* Domain Navigation */}
      <div className="px-2 space-y-0.5">
        {sidebarDomains.map((item: SidebarItem) => {
          const Icon = iconMap[item.icon] || Home
          return (
            <Tooltip key={item.id} delayDuration={300}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => onDomainChange(item.domain)}
                  className={cn(
                    'flex items-center gap-2 w-full rounded-md px-2 py-1.5 text-sm transition-colors',
                    activeDomain === item.domain
                      ? 'bg-accent text-accent-foreground font-medium'
                      : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground',
                    collapsed && 'justify-center px-0'
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && (
                    <>
                      <span className="flex-1 text-left">{item.label}</span>
                      {item.badge && !clearedBadges.has(item.domain) && (
                        <Badge variant="secondary" className="h-5 min-w-5 px-1 text-[10px]">
                          {item.badge}
                        </Badge>
                      )}
                    </>
                  )}
                </button>
              </TooltipTrigger>
              {collapsed && (
                <TooltipContent side="right">
                  <p>{item.label}{item.badge ? ` (${item.badge})` : ''}</p>
                </TooltipContent>
              )}
            </Tooltip>
          )
        })}
      </div>

      {/* Separator */}
      <Separator className="my-3" />

      {/* Chat History */}
      {!collapsed && (
        <div className="flex-1 overflow-hidden">
          <div className="px-2 mb-2">
            <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
              对话历史
            </span>
          </div>
          <ScrollArea className="h-full">
            <div className="px-2 space-y-0.5">
              {(['today', 'yesterday', 'past'] as const).map((group) => {
                const items = chatHistory.filter((h: ChatHistoryItem) => h.group === group)
                if (items.length === 0) return null
                return (
                  <div key={group}>
                    <div className="px-2 py-1.5">
                      <span className="text-[10px] text-muted-foreground">
                        {group === 'today' ? '今天' : group === 'yesterday' ? '昨天' : '更早'}
                      </span>
                    </div>
                    {items.map((item: ChatHistoryItem) => (
                      <button
                        key={item.id}
                        onClick={() => onSelectHistory(item.id)}
                        className={cn(
                          'flex items-center gap-2 w-full rounded-md px-2 py-1.5 text-sm transition-colors text-left',
                          selectedHistoryId === item.id
                            ? 'bg-accent text-accent-foreground'
                            : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
                        )}
                      >
                        <span className="truncate flex-1">{item.title}</span>
                      </button>
                    ))}
                  </div>
                )
              })}
            </div>
          </ScrollArea>
        </div>
      )}
    </div>
  )
}

// ===== SUGGESTION CHIPS =====
function SuggestionChips({ onSelect }: { onSelect: (label: string) => void }) {
  return (
    <div className="flex flex-wrap justify-center gap-2 mt-6">
      {suggestionChips.map((chip) => {
        const Icon = iconMap[chip.icon] || Sparkles
        return (
          <button
            key={chip.id}
            onClick={() => onSelect(chip.label)}
            className="flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground hover:border-accent"
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{chip.label}</span>
          </button>
        )
      })}
    </div>
  )
}

// ===== RESULT CARD =====
function ResultCardView({ card }: { card: ResultCard }) {
  if (card.type === 'data-table') {
    const columns = card.data.columns as string[]
    const rows = card.data.rows as string[][]
    return (
      <Card className="mt-2 border-border/50 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {columns.map((col) => (
                    <th key={col} className="px-3 py-2 text-left font-medium text-muted-foreground">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i} className="border-b border-border/50 hover:bg-muted/30">
                    {row.map((cell, j) => (
                      <td
                        key={j}
                        className={cn(
                          'px-3 py-2',
                          typeof cell === 'string' && cell.startsWith('+') && 'text-green-600 font-medium',
                          typeof cell === 'string' && cell.startsWith('-') && 'text-red-500 font-medium'
                        )}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {card.actions && card.actions.length > 0 && (
            <div className="flex gap-2 mt-3 pt-3 border-t border-border/50">
              {card.actions.map((action) => (
                <Button key={action.id} variant={action.variant} size="sm" className="text-xs">
                  {action.label}
                </Button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    )
  }
  if (card.type === 'chart') {
    const chartType = card.data.chartType as string
    if (chartType === 'sales-trend') {
      return (
        <div className="mt-2 animate-in fade-in slide-in-from-bottom-2 duration-500">
          <SalesTrendChart data={generateSalesTrend()} title={card.title} />
        </div>
      )
    }
    if (chartType === 'store-compare') {
      return (
        <div className="mt-2 animate-in fade-in slide-in-from-bottom-2 duration-500">
          <StoreCompareChart data={generateStoreCompare()} title={card.title} />
        </div>
      )
    }
    if (chartType === 'distribution') {
      return (
        <div className="mt-2 animate-in fade-in slide-in-from-bottom-2 duration-500">
          <DistributionChart data={generateModelDistribution()} title={card.title} />
        </div>
      )
    }
    return null
  }

  return null
}

// ===== CHAT MESSAGE =====
function ChatBubble({ message, streaming, onRegenerate }: { message: ChatMessage; streaming?: boolean; onRegenerate?: (msgId: string) => void }) {
  const isUser = message.role === 'user'
  const [copied, setCopied] = useState(false)
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null)

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div className={cn('flex gap-3 py-3', isUser && 'flex-row-reverse')}>
      {/* Avatar */}
      <div
        className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-medium',
          isUser ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
        )}
      >
        {isUser ? currentUser.name[0] : <Sparkles className="h-4 w-4" />}
      </div>

      {/* Content */}
      <div className="flex-1 max-w-[70%]">
        <div
          className={cn(
            'inline-block rounded-lg text-sm',
            isUser
              ? 'bg-primary text-primary-foreground px-4 py-2 rounded-2xl max-w-fit'
              : 'bg-transparent px-3 py-2'
          )}
        >
          {message.content}
          {streaming && !isUser && (
            <span className="inline-block w-0.5 h-4 bg-foreground/60 ml-0.5 animate-pulse align-middle" />
          )}
        </div>

        {/* Result Cards — only show after streaming completes */}
        {!streaming && message.resultCards?.map((card) => (
          <div key={card.id} className="text-left mt-1 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <ResultCardView card={card} />
          </div>
        ))}

        {/* Action Bar (for assistant messages, after streaming) */}
        {!isUser && !streaming && (
          <div className="flex gap-1 mt-1">
            <Tooltip delayDuration={300}>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleCopy}>
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{copied ? '已复制' : '复制'}</TooltipContent>
            </Tooltip>
            {onRegenerate && (
              <Tooltip delayDuration={300}>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onRegenerate(message.id)}>
                    <RotateCcw className="h-3.5 w-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>重新生成</TooltipContent>
              </Tooltip>
            )}
            <Tooltip delayDuration={300}>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn('h-7 w-7', feedback === 'up' && 'text-green-600')}
                  onClick={() => setFeedback(feedback === 'up' ? null : 'up')}
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>有帮助</TooltipContent>
            </Tooltip>
            <Tooltip delayDuration={300}>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn('h-7 w-7', feedback === 'down' && 'text-red-500')}
                  onClick={() => setFeedback(feedback === 'down' ? null : 'down')}
                >
                  <ThumbsDown className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>需改进</TooltipContent>
            </Tooltip>
          </div>
        )}
      </div>
    </div>
  )
}

// ===== STREAMING INDICATOR =====
function StreamingIndicator() {
  return (
    <div className="flex gap-3 py-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
        <Sparkles className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="flex items-center gap-1.5 py-2">
        <div className="h-2 w-2 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:0ms]" />
        <div className="h-2 w-2 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:150ms]" />
        <div className="h-2 w-2 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:300ms]" />
      </div>
    </div>
  )
}

// ===== INSIGHT PANEL =====
function InsightPanel({ insights, onInsightClick }: { insights: InsightItem[]; onInsightClick: (title: string) => void }) {
  return (
    <div className="w-72 border-l border-border bg-muted/20 flex flex-col h-full">
      <div className="p-4 border-b border-border">
        <h3 className="text-sm font-semibold text-foreground">今日洞察</h3>
        <p className="text-xs text-muted-foreground mt-0.5">AI 自动生成的关键发现</p>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-3 space-y-2">
          {insights.map((item) => {
            const SeverityIcon =
              item.severity === 'critical' ? AlertCircle :
              item.severity === 'warning' ? AlertTriangle :
              item.type === 'suggestion' ? Lightbulb :
              TrendingUp
            const severityColor =
              item.severity === 'critical' ? 'text-red-500' :
              item.severity === 'warning' ? 'text-amber-500' :
              item.type === 'suggestion' ? 'text-blue-500' :
              'text-muted-foreground'

            return (
              <button
                key={item.id}
                onClick={() => onInsightClick(item.title)}
                className="w-full text-left p-3 rounded-lg border border-border/50 bg-background hover:bg-accent/30 transition-colors"
              >
                <div className="flex items-start gap-2">
                  <SeverityIcon className={cn('h-4 w-4 mt-0.5 shrink-0', severityColor)} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground leading-tight">{item.title}</p>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{item.description}</p>
                    {item.value && (
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-lg font-semibold text-foreground">{item.value}</span>
                        {item.change !== undefined && (
                          <span
                            className={cn(
                              'flex items-center text-xs font-medium',
                              item.change > 0 ? 'text-green-600' : item.change < 0 ? 'text-red-500' : 'text-muted-foreground'
                            )}
                          >
                            {item.change > 0 ? <TrendingUp className="h-3 w-3 mr-0.5" /> :
                             item.change < 0 ? <TrendingDown className="h-3 w-3 mr-0.5" /> :
                             <Minus className="h-3 w-3 mr-0.5" />}
                            {Math.abs(item.change)}%
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                </div>
              </button>
            )
          })}
        </div>
      </ScrollArea>
    </div>
  )
}

// ===== QUICK SUGGESTIONS =====
const quickSuggestions = [
  '今日销售概览', '库存预警', '待处理工单', '舆情动态',
]

// ===== COMPOSER =====
function Composer({
  onSend,
  isStreaming,
  onStop,
}: {
  onSend: (text: string) => void
  isStreaming: boolean
  onStop: () => void
}) {
  const [input, setInput] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = 'auto'
      textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`
    }
  }, [input])

  const handleSend = () => {
    const text = input.trim()
    if (!text || isStreaming) return
    onSend(text)
    setInput('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const showSuggestions = isFocused && !input.trim() && !isStreaming

  return (
    <div className="border-t border-border bg-background p-4">
      {/* Quick Suggestions */}
      <div
        className={cn(
          'max-w-3xl mx-auto mb-2 overflow-hidden transition-all duration-200',
          showSuggestions ? 'max-h-10 opacity-100' : 'max-h-0 opacity-0'
        )}
      >
        <div className="flex gap-1.5">
          {quickSuggestions.map((s) => (
            <button
              key={s}
              onClick={() => onSend(s)}
              className="px-2.5 py-1 rounded-full text-xs border border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-3xl mx-auto relative">
        <Textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={isStreaming ? 'AI 正在思考中...' : '输入你的问题或指令...'}
          className="min-h-[48px] max-h-[200px] resize-none pr-12 rounded-xl border-border bg-muted/30 focus-visible:ring-1 focus-visible:ring-ring transition-shadow"
          disabled={isStreaming}
          rows={1}
        />
        {isStreaming ? (
          <Button
            size="icon"
            variant="destructive"
            className="absolute right-2 bottom-2 h-8 w-8 rounded-lg"
            onClick={onStop}
          >
            <Square className="h-3.5 w-3.5" />
          </Button>
        ) : (
          <Button
            size="icon"
            className="absolute right-2 bottom-2 h-8 w-8 rounded-lg"
            onClick={handleSend}
            disabled={!input.trim()}
          >
            <Send className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
      <p className="text-[10px] text-muted-foreground text-center mt-2">
        Enter 发送 · Shift+Enter 换行
      </p>
    </div>
  )
}

// ===== MAIN WORKBENCH =====
export default function Workbench() {
  const {
    messages, isStreaming, streamingMsgId, activeDomain,
    sidebarCollapsed, showInsights,
    sendMessage, appendStreamChunk, startStream, endStream,
    setActiveDomain, toggleSidebar, toggleInsights, newChat,
  } = useChatStore()

  const [selectedHistoryId, setSelectedHistoryId] = useState<string>()
  const [clearedBadges, setClearedBadges] = useState<Set<string>>(new Set())
  const chatEndRef = useRef<HTMLDivElement>(null)
  const abortRef = useRef<AbortController | null>(null)
  const mockIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const location = useLocation()
  const consumedRef = useRef(false)

  // Auto-scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isStreaming])

  // Consume initialMessage from navigation state (e.g., morning brief drill-down)
  useEffect(() => {
    const state = location.state as { initialMessage?: string } | null
    if (state?.initialMessage && !consumedRef.current) {
      consumedRef.current = true
      // Delay to let the component fully mount before triggering send
      setTimeout(() => handleSend(state.initialMessage!), 300)
    }
  }, [location.state])

  const handleSend = useCallback(async (text: string) => {
    // Add user + empty AI message to store
    sendMessage(text)

    // Create AbortController synchronously so Stop button works immediately
    const controller = new AbortController()
    abortRef.current = controller

    try {
      // Try backend SSE streaming
      await streamChat(text, null, {
        onStart: (threadId) => startStream(threadId),
        onText: (chunk) => appendStreamChunk(chunk),
        onDone: () => {
          endStream()
          abortRef.current = null
        },
        onError: (error) => {
          console.warn('Backend stream error, falling back to mock:', error)
          abortRef.current = null
          fallbackToMock(text)
        },
      }, activeDomain, controller.signal)
    } catch {
      // Backend not available, fall back to local mock
      abortRef.current = null
      fallbackToMock(text)
    }
  }, [sendMessage, appendStreamChunk, startStream, endStream, activeDomain])

  // Fallback: simulate streaming with mock data when backend unavailable
  const fallbackToMock = useCallback((text: string) => {
    let mockContent: string
    if (text.includes('销售') || text.includes('销量')) {
      mockContent = mockMessages[1]?.content || '好的，以下是最新的销售数据概览。华东区整体呈增长态势，南京新街口店环比增长最快（+15.2%）。'
    } else if (text.includes('库存') || text.includes('补货')) {
      mockContent = '当前华东区库存预警：XX300红色预计3天后断货，已自动生成30台补货建议单。XX500白色杭州店低于安全库存，建议补货10台。'
    } else if (text.includes('工单') || text.includes('售后')) {
      mockContent = '今日待处理售后工单共2个。WO-001（高优）发动机异响，AI诊断气门间隙异常概率65%；WO-002（普通）前刹车片异响，磨损至极限概率80%。'
    } else {
      mockContent = '收到你的问题。作为 MotoAI 营销服助手，我可以帮你查询销售数据、监控库存、处理工单、生成营销内容和分析舆情。请直接告诉我你需要什么帮助？'
    }

    // Simulate streaming character by character
    let i = 0
    mockIntervalRef.current = setInterval(() => {
      if (i < mockContent.length) {
        appendStreamChunk(mockContent[i])
        i++
      } else {
        if (mockIntervalRef.current) clearInterval(mockIntervalRef.current)
        mockIntervalRef.current = null
        endStream()
      }
    }, 20)
  }, [appendStreamChunk, endStream])

  const handleStop = () => {
    abortRef.current?.abort()
    abortRef.current = null
    if (mockIntervalRef.current) {
      clearInterval(mockIntervalRef.current)
      mockIntervalRef.current = null
    }
    endStream()
  }

  const handleNewChat = () => {
    newChat()
    setSelectedHistoryId(undefined)
  }

  const handleChipSelect = (label: string) => {
    handleSend(label)
  }

  const handleInsightClick = (title: string) => {
    handleSend(`详细分析一下：${title}`)
  }

  const handleDomainChange = (domain: string) => {
    setActiveDomain(domain)
    setClearedBadges((prev) => new Set(prev).add(domain))
  }

  const handleRegenerate = useCallback((msgId: string) => {
    // Find the user message before this AI message
    const idx = messages.findIndex((m) => m.id === msgId)
    if (idx > 0) {
      const userMsg = messages[idx - 1]
      if (userMsg?.role === 'user') {
        // Remove the old AI message and resend
        const store = useChatStore.getState()
        store.setMessages(messages.filter((m) => m.id !== msgId))
        handleSend(userMsg.content)
      }
    }
  }, [messages])

  const hasMessages = messages.length > 0

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={toggleSidebar}
        activeDomain={activeDomain}
        onDomainChange={handleDomainChange}
        onNewChat={handleNewChat}
        onSelectHistory={(id) => {
          setSelectedHistoryId(id)
          // Load mock history messages
          useChatStore.getState().setMessages(mockMessages)
        }}
        selectedHistoryId={selectedHistoryId}
        clearedBadges={clearedBadges}
      />

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Bar */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-foreground">{currentUser.name}</span>
            <Badge variant="secondary" className="text-[10px]">
              {currentUser.department}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-muted-foreground gap-1"
              onClick={toggleInsights}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {showInsights ? '隐藏洞察' : '显示洞察'}
            </Button>
          </div>
        </div>

        <div className="flex flex-1 min-h-0">
          {/* Chat Area */}
          <div className="flex flex-1 flex-col min-w-0">
            {hasMessages ? (
              <ScrollArea className="flex-1">
                <div className="max-w-3xl mx-auto px-4 py-4">
                  {messages.map((msg) => (
                    <ChatBubble
                      key={msg.id}
                      message={msg}
                      streaming={msg.id === streamingMsgId}
                      onRegenerate={handleRegenerate}
                    />
                  ))}
                  <div ref={chatEndRef} />
                </div>
              </ScrollArea>
            ) : activeDomain !== 'workbench' && domainGuidance[activeDomain] ? (
              <div className="flex-1 flex flex-col items-center justify-center px-4">
                <div className="text-center mb-6">
                  {(() => {
                    const DomainIcon = iconMap[sidebarDomains.find((d) => d.domain === activeDomain)?.icon || 'Home'] || Sparkles
                    return (
                      <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-accent/50 mb-4">
                        <DomainIcon className="h-7 w-7 text-accent-foreground/70" />
                      </div>
                    )
                  })()}
                  <h1 className="text-xl font-semibold text-foreground mb-1">
                    {domainGuidance[activeDomain].title}
                  </h1>
                  <p className="text-muted-foreground text-sm">
                    {domainGuidance[activeDomain].desc}
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  {domainGuidance[activeDomain].suggestions.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => handleSend(s)}
                      className="flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground hover:border-accent"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{s}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center px-4">
                <div className="text-center mb-8">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-muted mb-4">
                    <Sparkles className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h1 className="text-2xl font-semibold text-foreground mb-2">
                    你好，{currentUser.name}
                  </h1>
                  <p className="text-muted-foreground text-sm max-w-md">
                    我是你的 AI 营销服助手。你可以用自然语言查询数据、创建方案、处理工单，或直接点击下方建议开始。
                  </p>
                </div>
                <SuggestionChips onSelect={handleChipSelect} />
              </div>
            )}

            {/* Composer */}
            <Composer onSend={handleSend} isStreaming={isStreaming} onStop={handleStop} />
          </div>

          {/* Insights Panel */}
          {showInsights && <InsightPanel insights={mockInsights} onInsightClick={handleInsightClick} />}
        </div>
      </div>
    </div>
  )
}
