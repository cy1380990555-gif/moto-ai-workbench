import { useState } from 'react'
import {
  ArrowLeft, CheckCircle2, Circle, Clock, Bell, MessageSquare, User,
  Sparkles, Send, Phone, MapPin, ChevronRight, AlertTriangle,
  Wrench, Users, TrendingUp, Calendar, Package, Star,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

// ===== TYPES =====
interface StoreTask {
  id: string
  title: string
  desc: string
  priority: 'high' | 'medium' | 'low'
  status: 'pending' | 'done'
  type: 'follow-up' | 'delivery' | 'event' | 'inspection'
  dueTime?: string
  aiNote?: string
}

interface StoreAlert {
  id: string
  title: string
  desc: string
  time: string
  type: 'reminder' | 'alert' | 'suggestion'
  read: boolean
}

interface MobileChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
}

// ===== MOCK DATA =====
const storeTasks: StoreTask[] = [
  {
    id: 't1', title: '跟进高意向客户张先生', desc: 'XX500试驾后3天，意向度极高',
    priority: 'high', status: 'pending', type: 'follow-up', dueTime: '10:00',
    aiNote: 'AI 建议：张先生关注分期方案，建议发送12期免息详情',
  },
  {
    id: 't2', title: '确认XX300到货验收', desc: '红色款10台今日到货',
    priority: 'high', status: 'pending', type: 'delivery', dueTime: '14:00',
  },
  {
    id: 't3', title: '试驾车辆检查', desc: '下午2点有预约试驾，检查XX500试驾车状态',
    priority: 'medium', status: 'pending', type: 'inspection', dueTime: '13:30',
    aiNote: 'AI 提醒：试驾车后轮刹车片使用已达80%，建议检查',
  },
  {
    id: 't4', title: '618活动物料布置', desc: '确认展架、海报、赠品到位',
    priority: 'medium', status: 'pending', type: 'event', dueTime: '16:00',
  },
  {
    id: 't5', title: '回访上周保养客户', desc: '3位客户需回访满意度',
    priority: 'low', status: 'done', type: 'follow-up',
  },
]

const storeAlerts: StoreAlert[] = [
  { id: 'a1', title: '库存预警', desc: 'XX300黑色款仅剩2台，建议尽快补货', time: '08:30', type: 'alert', read: false },
  { id: 'a2', title: '新客户线索', desc: '来自抖音的高意向线索，建议30分钟内联系', time: '09:15', type: 'reminder', read: false },
  { id: 'a3', title: 'AI 建议', desc: '根据近期咨询趋势，建议增加XX500试驾频次', time: '09:45', type: 'suggestion', read: false },
  { id: 'a4', title: '工单更新', desc: 'WO-001已完成诊断，等待客户确认维修方案', time: '10:20', type: 'reminder', read: true },
  { id: 'a5', title: '竞品动态', desc: '竞品XX品牌本周推出以旧换新活动，注意应对', time: '昨天', type: 'alert', read: true },
]

const quickActions = [
  { label: '扫码查库存', icon: Package, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { label: '客户签到', icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
  { label: '提交工单', icon: Wrench, color: 'text-amber-600', bg: 'bg-amber-50' },
  { label: '今日业绩', icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-50' },
]

// ===== TASK CARD =====
function TaskCard({ task, onToggle }: { task: StoreTask; onToggle: (id: string) => void }) {
  const priorityDot = task.priority === 'high' ? 'bg-red-500' : task.priority === 'medium' ? 'bg-amber-400' : 'bg-blue-400'
  const typeLabels: Record<string, string> = {
    'follow-up': '客户跟进', delivery: '到货验收', event: '活动执行', inspection: '车辆检查',
  }

  return (
    <Card className={cn('border-border/50 shadow-sm', task.status === 'done' && 'opacity-60')}>
      <CardContent className="p-3">
        <div className="flex items-start gap-3">
          <button onClick={() => onToggle(task.id)} className="mt-0.5 shrink-0">
            {task.status === 'done' ? (
              <CheckCircle2 className="h-5 w-5 text-green-500" />
            ) : (
              <Circle className="h-5 w-5 text-muted-foreground/40 hover:text-muted-foreground" />
            )}
          </button>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <div className={cn('h-1.5 w-1.5 rounded-full', priorityDot)} />
              <span className={cn('text-sm font-medium', task.status === 'done' && 'line-through text-muted-foreground')}>
                {task.title}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">{task.desc}</p>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="outline" className="text-[9px] px-1.5 h-4">
                {typeLabels[task.type]}
              </Badge>
              {task.dueTime && (
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3 text-muted-foreground/50" />
                  <span className="text-[10px] text-muted-foreground">{task.dueTime}</span>
                </div>
              )}
            </div>
            {task.aiNote && (
              <div className="flex items-start gap-1.5 mt-2 p-2 rounded-md bg-blue-50/60 border border-blue-100/50">
                <Sparkles className="h-3 w-3 text-blue-500 mt-0.5 shrink-0" />
                <p className="text-[10px] text-blue-700 leading-relaxed">{task.aiNote}</p>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// ===== ALERT CARD =====
function AlertCard({ alert, onRead }: { alert: StoreAlert; onRead: (id: string) => void }) {
  const typeConfig: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
    alert: { icon: AlertTriangle, color: 'text-red-500', bg: 'bg-red-50' },
    reminder: { icon: Bell, color: 'text-blue-500', bg: 'bg-blue-50' },
    suggestion: { icon: Sparkles, color: 'text-purple-500', bg: 'bg-purple-50' },
  }
  const config = typeConfig[alert.type]
  const Icon = config.icon

  return (
    <button
      onClick={() => onRead(alert.id)}
      className={cn(
        'w-full text-left p-3 rounded-lg border transition-colors',
        alert.read
          ? 'border-border/30 bg-background'
          : 'border-primary/10 bg-accent/20'
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn('flex h-8 w-8 items-center justify-center rounded-lg shrink-0', config.bg)}>
          <Icon className={cn('h-4 w-4', config.color)} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">{alert.title}</span>
            <span className="text-[10px] text-muted-foreground">{alert.time}</span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{alert.desc}</p>
        </div>
        {!alert.read && <div className="h-2 w-2 rounded-full bg-primary shrink-0 mt-2" />}
      </div>
    </button>
  )
}

// ===== TODAY TAB =====
function TodayTab() {
  const [tasks, setTasks] = useState(storeTasks)
  const pendingCount = tasks.filter((t) => t.status === 'pending').length
  const doneCount = tasks.filter((t) => t.status === 'done').length

  const handleToggle = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => t.id === id ? { ...t, status: t.status === 'pending' ? 'done' as const : 'pending' as const } : t)
    )
  }

  return (
    <ScrollArea className="flex-1">
      <div className="px-4 py-4 space-y-4">
        {/* Stats Bar */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-red-500" />
            <span className="text-xs text-muted-foreground">待办 {pendingCount}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-green-500" />
            <span className="text-xs text-muted-foreground">完成 {doneCount}</span>
          </div>
        </div>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-4 gap-2">
          {quickActions.map((action) => {
            const Icon = action.icon
            return (
              <button
                key={action.label}
                className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-border/50 bg-background hover:bg-accent/30 transition-colors"
              >
                <div className={cn('flex h-9 w-9 items-center justify-center rounded-lg', action.bg)}>
                  <Icon className={cn('h-4 w-4', action.color)} />
                </div>
                <span className="text-[10px] text-muted-foreground text-center leading-tight">{action.label}</span>
              </button>
            )
          })}
        </div>

        {/* Task List */}
        <div>
          <h3 className="text-sm font-medium text-foreground mb-2">今日任务</h3>
          <div className="space-y-2">
            {tasks.filter((t) => t.status === 'pending').map((task) => (
              <TaskCard key={task.id} task={task} onToggle={handleToggle} />
            ))}
          </div>
        </div>

        {/* Completed */}
        {doneCount > 0 && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-2">已完成</h3>
            <div className="space-y-2">
              {tasks.filter((t) => t.status === 'done').map((task) => (
                <TaskCard key={task.id} task={task} onToggle={handleToggle} />
              ))}
            </div>
          </div>
        )}
      </div>
    </ScrollArea>
  )
}

// ===== ALERTS TAB =====
function AlertsTab() {
  const [alerts, setAlerts] = useState(storeAlerts)
  const unreadCount = alerts.filter((a) => !a.read).length

  const handleRead = (id: string) => {
    setAlerts((prev) => prev.map((a) => a.id === id ? { ...a, read: true } : a))
  }

  return (
    <ScrollArea className="flex-1">
      <div className="px-4 py-4 space-y-3">
        {unreadCount > 0 && (
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-muted-foreground">{unreadCount} 条未读</span>
            <Button variant="ghost" size="sm" className="text-xs h-6" onClick={() => setAlerts((prev) => prev.map((a) => ({ ...a, read: true })))}>
              全部已读
            </Button>
          </div>
        )}
        {alerts.map((alert) => (
          <AlertCard key={alert.id} alert={alert} onRead={handleRead} />
        ))}
      </div>
    </ScrollArea>
  )
}

// ===== CHAT TAB =====
function ChatTab() {
  const [messages, setMessages] = useState<MobileChatMessage[]>([
    { id: 'm0', role: 'assistant', content: '你好！我是门店 AI 助手。可以帮你查库存、跟进客户、处理工单，有什么需要直接问我。' },
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)

  const handleSend = () => {
    const text = input.trim()
    if (!text || isTyping) return
    const userMsg: MobileChatMessage = { id: `m${Date.now()}`, role: 'user', content: text }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setIsTyping(true)

    setTimeout(() => {
      const aiMsg: MobileChatMessage = {
        id: `m${Date.now() + 1}`,
        role: 'assistant',
        content: '好的，我来帮你查一下。XX300红色目前门店库存2台，已提交补货申请，预计后天到货。如需调货可联系区域经理。',
      }
      setMessages((prev) => [...prev, aiMsg])
      setIsTyping(false)
    }, 1500)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <ScrollArea className="flex-1">
        <div className="px-4 py-4 space-y-3">
          {messages.map((msg) => (
            <div key={msg.id} className={cn('flex gap-2', msg.role === 'user' && 'flex-row-reverse')}>
              <div className={cn(
                'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs',
                msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'
              )}>
                {msg.role === 'user' ? '王' : <Sparkles className="h-3.5 w-3.5 text-muted-foreground" />}
              </div>
              <div className={cn(
                'rounded-2xl px-3 py-2 text-sm max-w-[75%]',
                msg.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-foreground'
              )}>
                {msg.content}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex gap-2">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted">
                <Sparkles className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
              <div className="flex items-center gap-1 bg-muted rounded-2xl px-3 py-2">
                <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:0ms]" />
                <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:150ms]" />
                <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:300ms]" />
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
      <div className="border-t border-border p-3 bg-background">
        <div className="relative">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="问 AI 任何问题..."
            className="min-h-[40px] max-h-[100px] resize-none pr-10 rounded-xl border-border bg-muted/30 text-sm"
            rows={1}
          />
          <Button
            size="icon"
            className="absolute right-1.5 bottom-1.5 h-7 w-7 rounded-lg"
            onClick={handleSend}
            disabled={!input.trim()}
          >
            <Send className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  )
}

// ===== PROFILE TAB =====
function ProfileTab() {
  const menuItems = [
    { icon: MapPin, label: '杭州西湖店', desc: '我的门店', arrow: true },
    { icon: Calendar, label: '排班日历', desc: '本月排班', arrow: true },
    { icon: Star, label: '我的业绩', desc: '本月销量 48 台', arrow: true },
    { icon: Phone, label: '联系区域经理', desc: '张经理', arrow: false },
  ]

  return (
    <ScrollArea className="flex-1">
      <div className="px-4 py-4 space-y-4">
        {/* Profile Card */}
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg font-semibold">
                王
              </div>
              <div>
                <h3 className="text-sm font-semibold">王小明</h3>
                <p className="text-xs text-muted-foreground">杭州西湖店 · 销售顾问</p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary" className="text-[9px] h-4">本月 Top 3</Badge>
                  <span className="text-[10px] text-muted-foreground">销量 48 台</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-2">
          <Card className="border-border/50">
            <CardContent className="p-3 text-center">
              <p className="text-xl font-bold">48</p>
              <p className="text-[10px] text-muted-foreground">本月销量</p>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-3 text-center">
              <p className="text-xl font-bold">12</p>
              <p className="text-[10px] text-muted-foreground">试驾数</p>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-3 text-center">
              <p className="text-xl font-bold">4.8</p>
              <p className="text-[10px] text-muted-foreground">客户评分</p>
            </CardContent>
          </Card>
        </div>

        {/* Menu Items */}
        <div className="space-y-1">
          {menuItems.map((item, i) => {
            const Icon = item.icon
            return (
              <button
                key={i}
                className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-muted/50 transition-colors"
              >
                <Icon className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1 text-left">
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-[10px] text-muted-foreground">{item.desc}</p>
                </div>
                {item.arrow && <ChevronRight className="h-4 w-4 text-muted-foreground/50" />}
              </button>
            )
          })}
        </div>

        <Separator />
        <p className="text-[10px] text-muted-foreground text-center">MotoAI 门店版 v1.0</p>
      </div>
    </ScrollArea>
  )
}

// ===== TAB CONFIG =====
const tabs = [
  { id: 'today', label: '今日', icon: Calendar },
  { id: 'alerts', label: '消息', icon: Bell, badge: 3 },
  { id: 'chat', label: 'AI 助手', icon: MessageSquare },
  { id: 'profile', label: '我的', icon: User },
]

// ===== MAIN COMPONENT =====
export default function MobileStore({ onBack }: { onBack: () => void }) {
  const [activeTab, setActiveTab] = useState('today')
  const unreadAlerts = storeAlerts.filter((a) => !a.read).length

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h2 className="text-sm font-semibold text-foreground">MotoAI 门店版</h2>
            <p className="text-[10px] text-muted-foreground">杭州西湖店 · 王小明</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-h-0">
        {activeTab === 'today' && <TodayTab />}
        {activeTab === 'alerts' && <AlertsTab />}
        {activeTab === 'chat' && <ChatTab />}
        {activeTab === 'profile' && <ProfileTab />}
      </div>

      {/* Bottom Tab Bar */}
      <div className="border-t border-border bg-background px-2 pb-2 pt-1">
        <div className="flex items-center justify-around">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            const badge = tab.id === 'alerts' ? unreadAlerts : undefined
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex flex-col items-center gap-0.5 py-1 px-3 rounded-lg transition-colors relative',
                  isActive ? 'text-primary' : 'text-muted-foreground'
                )}
              >
                <div className="relative">
                  <Icon className="h-5 w-5" />
                  {badge && badge > 0 && (
                    <div className="absolute -top-1 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1">
                      <span className="text-[9px] text-white font-medium">{badge}</span>
                    </div>
                  )}
                </div>
                <span className={cn('text-[10px]', isActive ? 'font-medium' : '')}>{tab.label}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
