import {
  ArrowLeft, Send, CheckCircle2, AlertCircle, Sparkles,
  BarChart3, Megaphone, Wrench, MapPin, Calendar, DollarSign,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { useRef, useState } from 'react'
import type { StoreSalesData, CampaignDraft, WorkOrder } from '../shared/types'
import { mockSalesData, mockCampaign, mockWorkOrders } from '../shared/mock-data'

// ===== SALES DATA CARD =====
function SalesDataCard({ data }: { data: StoreSalesData[] }) {
  return (
    <Card className="border-border/50 shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-blue-500" />
            华东区5月门店销售数据
          </CardTitle>
          <Badge variant="secondary" className="text-[10px]">已更新</Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-0 space-y-3">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-2 py-2 text-left font-medium text-muted-foreground">门店</th>
                <th className="px-2 py-2 text-right font-medium text-muted-foreground">销量</th>
                <th className="px-2 py-2 text-right font-medium text-muted-foreground">营收(万)</th>
                <th className="px-2 py-2 text-right font-medium text-muted-foreground">环比</th>
                <th className="px-2 py-2 text-left font-medium text-muted-foreground">热销车型</th>
              </tr>
            </thead>
            <tbody>
              {data.map((store) => (
                <tr key={store.storeName} className="border-b border-border/30 hover:bg-muted/20">
                  <td className="px-2 py-2 font-medium">{store.storeName}</td>
                  <td className="px-2 py-2 text-right">{store.salesVolume}</td>
                  <td className="px-2 py-2 text-right">{store.revenue}</td>
                  <td className={cn('px-2 py-2 text-right font-medium', store.growth > 0 ? 'text-green-600' : 'text-red-500')}>
                    {store.growth > 0 ? '+' : ''}{store.growth}%
                  </td>
                  <td className="px-2 py-2">
                    <Badge variant="outline" className="text-[10px]">{store.topModel}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex gap-2 pt-2">
          <Button size="sm" variant="outline" className="text-xs">导出报表</Button>
          <Button size="sm" variant="ghost" className="text-xs text-muted-foreground">查看趋势图</Button>
          <Button size="sm" variant="ghost" className="text-xs text-muted-foreground">对比上月</Button>
        </div>
      </CardContent>
    </Card>
  )
}

// ===== CAMPAIGN FORM CARD =====
function CampaignFormCard({ campaign }: { campaign: CampaignDraft }) {
  const [confirmed, setConfirmed] = useState(false)

  return (
    <Card className="border-border/50 shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Megaphone className="h-4 w-4 text-purple-500" />
            AI 生成的活动方案
          </CardTitle>
          <Badge variant="outline" className="text-[10px]">{campaign.status === 'draft' ? '草稿' : campaign.status}</Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-0 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-[10px] text-muted-foreground">活动名称</label>
            <Input defaultValue={campaign.name} className="h-8 text-sm mt-1" />
          </div>
          <div>
            <label className="text-[10px] text-muted-foreground">活动类型</label>
            <Input defaultValue={campaign.type} className="h-8 text-sm mt-1" readOnly />
          </div>
          <div>
            <label className="text-[10px] text-muted-foreground">活动时间</label>
            <Input defaultValue={campaign.dateRange} className="h-8 text-sm mt-1" />
          </div>
          <div>
            <label className="text-[10px] text-muted-foreground">预算 (元)</label>
            <Input defaultValue={campaign.budget} type="number" className="h-8 text-sm mt-1" />
          </div>
        </div>
        <div>
          <label className="text-[10px] text-muted-foreground">目标门店</label>
          <div className="flex gap-1 mt-1 flex-wrap">
            {campaign.targetStores.map((s) => (
              <Badge key={s} variant="secondary" className="text-[10px] flex items-center gap-1">
                <MapPin className="h-2.5 w-2.5" />{s}
              </Badge>
            ))}
          </div>
        </div>
        <div>
          <label className="text-[10px] text-muted-foreground">活动方案</label>
          <p className="text-sm text-foreground mt-1 leading-relaxed bg-muted/30 p-2 rounded-md">
            {campaign.description}
          </p>
        </div>
        <Separator />
        {confirmed ? (
          <div className="flex items-center gap-2 text-green-600 text-sm">
            <CheckCircle2 className="h-4 w-4" />
            <span>方案已提交审批，预计2小时内完成审核</span>
          </div>
        ) : (
          <div className="flex gap-2">
            <Button size="sm" onClick={() => setConfirmed(true)}>
              提交审批
            </Button>
            <Button size="sm" variant="outline" className="text-xs">
              修改方案
            </Button>
            <Button size="sm" variant="ghost" className="text-xs text-muted-foreground">
              AI 重新生成
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// ===== WORK ORDER CARD =====
function WorkOrderCard({ order }: { order: WorkOrder }) {
  const [resolved, setResolved] = useState(false)
  const statusColors: Record<string, string> = {
    pending: 'bg-gray-100 text-gray-600',
    diagnosing: 'bg-blue-100 text-blue-700',
    repairing: 'bg-amber-100 text-amber-700',
    completed: 'bg-green-100 text-green-700',
  }
  const statusLabels: Record<string, string> = {
    pending: '待处理', diagnosing: '诊断中', repairing: '维修中', completed: '已完成',
  }
  const priorityColors: Record<string, string> = {
    normal: 'text-muted-foreground', high: 'text-amber-600', urgent: 'text-red-500',
  }

  return (
    <Card className="border-border/50 shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Wrench className="h-4 w-4 text-amber-500" />
            工单 {order.orderNo}
          </CardTitle>
          <div className="flex items-center gap-2">
            <span className={cn('text-xs font-medium', priorityColors[order.priority])}>
              {order.priority === 'high' ? '高优' : order.priority === 'urgent' ? '紧急' : '普通'}
            </span>
            <Badge className={cn('text-[10px]', statusColors[order.status])}>
              {statusLabels[order.status]}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0 space-y-3">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <span className="text-[10px] text-muted-foreground">客户</span>
            <p className="font-medium">{order.customerName}</p>
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground">车型</span>
            <p className="font-medium">{order.motorcycleModel}</p>
          </div>
          <div className="col-span-2">
            <span className="text-[10px] text-muted-foreground">问题描述</span>
            <p className="text-sm">{order.issue}</p>
          </div>
          {order.assignee && (
            <div>
              <span className="text-[10px] text-muted-foreground">负责技师</span>
              <p className="text-sm">{order.assignee}</p>
            </div>
          )}
        </div>

        {/* AI Diagnosis */}
        {order.aiDiagnosis && (
          <div className="p-3 rounded-md bg-blue-50/50 border border-blue-100">
            <div className="flex items-center gap-1.5 mb-1">
              <Sparkles className="h-3.5 w-3.5 text-blue-500" />
              <span className="text-[10px] text-blue-600 font-medium">AI 诊断建议</span>
            </div>
            <p className="text-xs text-foreground leading-relaxed">{order.aiDiagnosis}</p>
          </div>
        )}

        <Separator />
        {resolved ? (
          <div className="flex items-center gap-2 text-green-600 text-sm">
            <CheckCircle2 className="h-4 w-4" />
            <span>已确认AI诊断，工单已更新</span>
          </div>
        ) : (
          <div className="flex gap-2">
            <Button size="sm" onClick={() => setResolved(true)}>
              确认诊断
            </Button>
            <Button size="sm" variant="outline" className="text-xs">
              重新分配
            </Button>
            <Button size="sm" variant="ghost" className="text-xs text-muted-foreground">
              联系客户
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// ===== SCENARIO SELECTOR =====
const scenarios = [
  { id: 'sales', label: '查询销售数据', icon: BarChart3, desc: '自然语言查询 + 数据卡片' },
  { id: 'campaign', label: '创建营销活动', icon: Megaphone, desc: '需求描述 + AI方案生成' },
  { id: 'workorder', label: '处理售后工单', icon: Wrench, desc: '工单详情 + AI诊断建议' },
]

// ===== CHAT COMPOSER =====
function ChatComposer({ onSend, disabled }: { onSend: (text: string) => void; disabled: boolean }) {
  const [input, setInput] = useState('')

  const handleSend = () => {
    const text = input.trim()
    if (!text || disabled) return
    onSend(text)
    setInput('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="border-t border-border bg-background p-4">
      <div className="max-w-2xl mx-auto relative">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={disabled ? 'AI 正在回复中...' : '输入追问或新的业务指令...'}
          className="min-h-[44px] max-h-[120px] resize-none pr-12 rounded-xl border-border bg-muted/30 focus-visible:ring-1 focus-visible:ring-ring"
          disabled={disabled}
          rows={1}
        />
        <Button
          size="icon"
          className="absolute right-2 bottom-2 h-8 w-8 rounded-lg"
          onClick={handleSend}
          disabled={!input.trim() || disabled}
        >
          <Send className="h-3.5 w-3.5" />
        </Button>
      </div>
      <p className="text-[10px] text-muted-foreground text-center mt-1.5">
        Enter 发送 · Shift+Enter 换行
      </p>
    </div>
  )
}

// ===== MAIN COMPONENT =====
export default function BusinessOps({ onBack }: { onBack: () => void }) {
  const [activeScenario, setActiveScenario] = useState<string | null>(null)
  const [followUps, setFollowUps] = useState<Record<string, { user: string; ai: string }[]>>({})
  const [isTyping, setIsTyping] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  const handleSend = (text: string) => {
    if (!activeScenario) return
    const current = followUps[activeScenario] || []
    setFollowUps((prev) => ({
      ...prev,
      [activeScenario]: [...current, { user: text, ai: '' }],
    }))
    setIsTyping(true)
    // Simulate AI response
    setTimeout(() => {
      setFollowUps((prev) => {
        const items = prev[activeScenario] || []
        const updated = [...items]
        const last = updated[updated.length - 1]
        if (last) {
          updated[updated.length - 1] = {
            ...last,
            ai: '收到你的追问。我正在分析相关数据，稍等片刻为你生成结果。如需进一步操作，请继续输入。',
          }
        }
        return { ...prev, [activeScenario]: updated }
      })
      setIsTyping(false)
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
    }, 1500)
  }

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-border">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h2 className="text-lg font-semibold text-foreground">对话式业务操作</h2>
          <p className="text-xs text-muted-foreground">通过自然语言完成业务操作，AI 返回可操作的结构化卡片</p>
        </div>
      </div>

      <div className="flex flex-1 min-h-0">
        {/* Scenario Selector */}
        <div className="w-56 border-r border-border p-4 space-y-2">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-3">演示场景</p>
          {scenarios.map((s) => {
            const Icon = s.icon
            return (
              <button
                key={s.id}
                onClick={() => setActiveScenario(s.id)}
                className={cn(
                  'flex items-center gap-3 w-full rounded-lg p-3 text-left transition-colors',
                  activeScenario === s.id
                    ? 'bg-accent text-accent-foreground'
                    : 'hover:bg-muted/50 text-muted-foreground hover:text-foreground'
                )}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <div>
                  <p className="text-sm font-medium">{s.label}</p>
                  <p className="text-[10px] text-muted-foreground">{s.desc}</p>
                </div>
              </button>
            )
          })}
        </div>

        {/* Demo Content */}
        <div className="flex-1 flex flex-col min-h-0">
          <ScrollArea className="flex-1">
            <div className="max-w-2xl mx-auto px-6 py-6">
              {!activeScenario && (
                <div className="flex flex-col items-center justify-center h-64 text-center">
                  <Sparkles className="h-10 w-10 text-muted-foreground/30 mb-4" />
                  <p className="text-sm text-muted-foreground">选择一个演示场景，查看 AI 对话式业务操作的交互效果</p>
                </div>
              )}

              {activeScenario === 'sales' && (
                <div className="space-y-4">
                  {/* User message */}
                  <div className="flex gap-3">
                    <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-medium shrink-0">李</div>
                    <div className="bg-primary text-primary-foreground rounded-2xl px-4 py-2 text-sm max-w-fit">
                      帮我看看华东区上个月各门店的销售数据
                    </div>
                  </div>
                  {/* AI response */}
                  <div className="flex gap-3">
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                      <Sparkles className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 space-y-2">
                      <p className="text-sm text-foreground">好的，以下是华东区5月份各门店的销售数据汇总：</p>
                      <SalesDataCard data={mockSalesData} />
                      <p className="text-xs text-muted-foreground mt-2">
                        洞察：南京新街口店环比增长最快（+15.2%），苏州工业园店是唯一负增长的门店（-2.1%），建议关注。
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeScenario === 'campaign' && (
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-medium shrink-0">李</div>
                    <div className="bg-primary text-primary-foreground rounded-2xl px-4 py-2 text-sm max-w-fit">
                      帮我创建一个618促销活动，针对华东区主力门店，主推XX300和XX500
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                      <Sparkles className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 space-y-2">
                      <p className="text-sm text-foreground">根据你的需求，我已生成了一份活动方案草稿，你可以直接编辑并确认：</p>
                      <CampaignFormCard campaign={mockCampaign} />
                    </div>
                  </div>
                </div>
              )}

              {activeScenario === 'workorder' && (
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-medium shrink-0">李</div>
                    <div className="bg-primary text-primary-foreground rounded-2xl px-4 py-2 text-sm max-w-fit">
                      看看今天有哪些待处理的售后工单
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                      <Sparkles className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 space-y-3">
                      <p className="text-sm text-foreground">今日共有 2 个待处理工单，AI 已为每个工单生成诊断建议：</p>
                      {mockWorkOrders.map((order) => (
                        <WorkOrderCard key={order.id} order={order} />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Follow-up messages */}
              {activeScenario && (followUps[activeScenario] || []).map((msg, i) => (
                <div key={i} className="space-y-4 mt-4">
                  <div className="flex gap-3">
                    <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-medium shrink-0">李</div>
                    <div className="bg-primary text-primary-foreground rounded-2xl px-4 py-2 text-sm max-w-fit">
                      {msg.user}
                    </div>
                  </div>
                  {msg.ai && (
                    <div className="flex gap-3">
                      <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                        <Sparkles className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-foreground">{msg.ai}</p>
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {/* Typing indicator */}
              {isTyping && (
                <div className="flex gap-3 mt-4">
                  <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                    <Sparkles className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="flex items-center gap-1.5 py-2">
                    <div className="h-2 w-2 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:0ms]" />
                    <div className="h-2 w-2 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:150ms]" />
                    <div className="h-2 w-2 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:300ms]" />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
          </ScrollArea>

          {/* Composer */}
          {activeScenario && (
            <ChatComposer onSend={handleSend} disabled={isTyping} />
          )}
        </div>
      </div>
    </div>
  )
}
