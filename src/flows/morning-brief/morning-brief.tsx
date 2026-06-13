import { useState, useEffect } from 'react'
import {
  TrendingUp, TrendingDown, Minus,
  AlertTriangle, AlertCircle, CheckCircle2, Circle,
  ArrowLeft, ChevronRight, Sparkles,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import { useAnimatedCounter, useStaggeredReveal } from '@/hooks/use-animations'
import { SalesTrendChart, DistributionChart, generateSalesTrend, generateModelDistribution } from '@/components/charts'
import { fetchMorningBrief } from '@/lib/api'
import type { MorningBrief, UserRole, ActionItem, KPIItem, AnomalyItem } from '../shared/types'
import { mockBriefManager, mockBriefExecutive, mockBriefStore } from '../shared/mock-data'

// ===== ROLE CONFIG =====
const roleConfig: Record<UserRole, { label: string; desc: string }> = {
  executive: { label: '高层视角', desc: '30秒快速概览' },
  manager: { label: '管理层视角', desc: '2分钟详细分析' },
  store: { label: '门店视角', desc: '1分钟行动指南' },
}

const briefMap: Record<UserRole, MorningBrief> = {
  executive: mockBriefExecutive,
  manager: mockBriefManager,
  store: mockBriefStore,
}

// ===== KPI CARD =====
function KPICard({ kpi, onDrillDown }: { kpi: MorningBrief['kpis'][0]; onDrillDown: (name: string) => void }) {
  const numericValue = parseFloat(kpi.value)
  const decimals = kpi.value.includes('.') ? kpi.value.split('.')[1]?.length || 0 : 0
  const animatedValue = useAnimatedCounter(numericValue, 1000, decimals)

  return (
    <button onClick={() => onDrillDown(kpi.name)} className="w-full text-left">
      <Card className="border-border/50 shadow-sm hover:shadow-md transition-shadow cursor-pointer hover:border-primary/20">
        <CardContent className="p-4">
          <p className="text-xs text-muted-foreground mb-1">{kpi.name}</p>
          <div className="flex items-end gap-2">
            <span className="text-2xl font-bold text-foreground tabular-nums">{animatedValue}</span>
            <span className="text-xs text-muted-foreground mb-0.5">{kpi.unit}</span>
          </div>
          <div className="flex items-center gap-1 mt-2">
            {kpi.trend === 'up' ? (
              <TrendingUp className="h-3 w-3 text-green-600" />
            ) : kpi.trend === 'down' ? (
              <TrendingDown className="h-3 w-3 text-red-500" />
            ) : (
              <Minus className="h-3 w-3 text-muted-foreground" />
            )}
            <span
              className={cn(
                'text-xs font-medium',
                kpi.trend === 'up' ? 'text-green-600' : kpi.trend === 'down' ? 'text-red-500' : 'text-muted-foreground'
              )}
            >
              {kpi.change > 0 ? '+' : ''}{kpi.change}%
            </span>
            <span className="text-[10px] text-muted-foreground">环比</span>
          </div>
        </CardContent>
      </Card>
    </button>
  )
}

// ===== ANOMALY ITEM =====
function AnomalyCard({ anomaly, onAction }: { anomaly: MorningBrief['anomalies'][0]; onAction: (text: string) => void }) {
  const isCritical = anomaly.severity === 'critical'
  return (
    <Card className={cn('border shadow-sm', isCritical ? 'border-red-200 bg-red-50/30' : 'border-amber-200 bg-amber-50/20')}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          {isCritical ? (
            <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 shrink-0" />
          ) : (
            <AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5 shrink-0" />
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-medium text-foreground">{anomaly.title}</h4>
              <Badge variant={isCritical ? 'destructive' : 'secondary'} className="text-[10px]">
                {anomaly.domain}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{anomaly.description}</p>
            {anomaly.affectedStores && (
              <div className="flex gap-1 mt-2">
                {anomaly.affectedStores.map((s) => (
                  <Badge key={s} variant="outline" className="text-[10px]">{s}</Badge>
                ))}
              </div>
            )}
            <div className="flex items-start gap-2 mt-3 p-2 rounded-md bg-muted/50">
              <Sparkles className="h-3.5 w-3.5 text-blue-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-[10px] text-blue-600 font-medium">AI 建议</p>
                <p className="text-xs text-foreground mt-0.5">{anomaly.suggestion}</p>
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              <Button
                size="sm"
                variant="outline"
                className="text-xs"
                onClick={() => onAction(`详细分析：${anomaly.title}`)}
              >
                深入分析
              </Button>
              <Button size="sm" variant="ghost" className="text-xs text-muted-foreground">
                稍后处理
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// ===== ACTION ITEM =====
function ActionCard({
  action,
  onConfirm,
  onSkip,
}: {
  action: MorningBrief['actions'][0]
  onConfirm: (id: string) => void
  onSkip: (id: string) => void
}) {
  const priorityColor =
    action.priority === 'high' ? 'bg-red-500' :
    action.priority === 'medium' ? 'bg-amber-500' :
    'bg-blue-400'

  return (
    <Card className="border-border/50 shadow-sm">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="flex flex-col items-center gap-1">
            {action.status === 'confirmed' ? (
              <CheckCircle2 className="h-5 w-5 text-green-500" />
            ) : action.status === 'skipped' ? (
              <Circle className="h-5 w-5 text-muted-foreground" />
            ) : (
              <Circle className="h-5 w-5 text-muted-foreground/40" />
            )}
            <div className={cn('w-1 h-6 rounded-full', priorityColor)} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h4 className={cn('text-sm font-medium', action.status !== 'pending' && 'text-muted-foreground line-through')}>
                {action.title}
              </h4>
              <Badge variant="secondary" className="text-[10px]">{action.domain}</Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-1">{action.description}</p>
            {action.status === 'pending' && (
              <div className="flex gap-2 mt-3">
                <Button size="sm" className="text-xs" onClick={() => onConfirm(action.id)}>
                  确认执行
                </Button>
                <Button size="sm" variant="ghost" className="text-xs text-muted-foreground" onClick={() => onSkip(action.id)}>
                  跳过
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// ===== MORNING BRIEF =====
export default function MorningBriefView({ onBack, onChatAction }: { onBack: () => void; onChatAction: (text: string) => void }) {
  const [activeRole, setActiveRole] = useState<UserRole>('manager')
  const [actionStates, setActionStates] = useState<Record<UserRole, ActionItem[]>>({
    executive: mockBriefExecutive.actions.map((a) => ({ ...a })),
    manager: mockBriefManager.actions.map((a) => ({ ...a })),
    store: mockBriefStore.actions.map((a) => ({ ...a })),
  })
  const [serverBriefs, setServerBriefs] = useState<Partial<Record<UserRole, MorningBrief>>>({})
  const [loading, setLoading] = useState(false)

  // Fetch brief from backend when role changes
  useEffect(() => {
    if (serverBriefs[activeRole]) return // Already loaded
    setLoading(true)
    fetchMorningBrief(activeRole)
      .then((data) => {
        const mapped: MorningBrief = {
          id: data.id,
          role: activeRole,
          date: data.date,
          summary: data.summary,
          kpis: data.kpis as unknown as KPIItem[],
          anomalies: data.anomalies as unknown as AnomalyItem[],
          actions: data.actions as unknown as ActionItem[],
        }
        setServerBriefs((prev) => ({ ...prev, [activeRole]: mapped }))
        setActionStates((prev) => ({ ...prev, [activeRole]: mapped.actions }))
      })
      .catch(() => {
        // Fall back to mock data (already set as default)
      })
      .finally(() => setLoading(false))
  }, [activeRole])

  const brief = serverBriefs[activeRole] || briefMap[activeRole]
  const actions = actionStates[activeRole]

  const handleConfirm = (id: string) => {
    setActionStates((prev) => ({
      ...prev,
      [activeRole]: prev[activeRole].map((a) => a.id === id ? { ...a, status: 'confirmed' as const } : a),
    }))
  }

  const handleSkip = (id: string) => {
    setActionStates((prev) => ({
      ...prev,
      [activeRole]: prev[activeRole].map((a) => a.id === id ? { ...a, status: 'skipped' as const } : a),
    }))
  }

  const handleKPIDrillDown = (kpiName: string) => {
    onChatAction(`详细分析"${kpiName}"的数据趋势和影响因素`)
  }

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-border">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h2 className="text-lg font-semibold text-foreground">AI 晨会日报</h2>
          <p className="text-xs text-muted-foreground">{brief.date} · AI 自动生成</p>
        </div>
      </div>

      {/* Role Tabs */}
      <Tabs value={activeRole} onValueChange={(v) => setActiveRole(v as UserRole)} className="flex-1 flex flex-col min-h-0">
        <div className="px-6 pt-3">
          <TabsList className="bg-muted/50">
            {(['executive', 'manager', 'store'] as UserRole[]).map((role) => (
              <TabsTrigger key={role} value={role} className="text-xs">
                {roleConfig[role].label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {(['executive', 'manager', 'store'] as UserRole[]).map((role) => (
          <TabsContent key={role} value={role} className="flex-1 mt-0 data-[state=active]:flex">
            <ScrollArea className="flex-1">
              <div className="max-w-4xl mx-auto px-6 py-6 space-y-6">
                {/* AI Summary */}
                <Card className="border-border/50 bg-gradient-to-r from-muted/30 to-transparent">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <Sparkles className="h-5 w-5 text-blue-500 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-[10px] text-blue-600 font-medium mb-1">AI 摘要</p>
                        <p className="text-sm text-foreground leading-relaxed">{brief.summary}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* KPI Grid */}
                <div>
                  <h3 className="text-sm font-medium text-foreground mb-3">核心指标</h3>
                  <div className={cn(
                    'grid gap-3',
                    role === 'executive' ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-2 md:grid-cols-3'
                  )}>
                    {brief.kpis.map((kpi, i) => (
                      <div
                        key={kpi.id}
                        className="animate-in fade-in slide-in-from-bottom-2"
                        style={{ animationDelay: `${i * 80}ms`, animationFillMode: 'backwards' }}
                      >
                        <KPICard kpi={kpi} onDrillDown={handleKPIDrillDown} />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Charts — trend + distribution */}
                {role !== 'store' && (
                  <div className="grid gap-3 md:grid-cols-2">
                    <SalesTrendChart data={generateSalesTrend()} title="本周销售趋势" />
                    <DistributionChart data={generateModelDistribution()} title="车型销量分布" />
                  </div>
                )}

                {/* Anomalies */}
                {brief.anomalies.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-foreground mb-3">异常预警</h3>
                    <div className="space-y-3">
                      {brief.anomalies.map((anomaly, i) => (
                        <div
                          key={anomaly.id}
                          className="animate-in fade-in slide-in-from-left-2"
                          style={{ animationDelay: `${(brief.kpis.length * 80) + (i * 120)}ms`, animationFillMode: 'backwards' }}
                        >
                          <AnomalyCard anomaly={anomaly} onAction={onChatAction} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Actions */}
                {role !== 'executive' && (
                  <div>
                    <h3 className="text-sm font-medium text-foreground mb-3">今日行动项</h3>
                    <div className="space-y-2">
                      {actions.map((action) => (
                        <ActionCard
                          key={action.id}
                          action={action}
                          onConfirm={handleConfirm}
                          onSkip={handleSkip}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Ask More */}
                <div className="flex justify-center pt-4">
                  <Button variant="outline" className="gap-2" onClick={() => onChatAction('基于今日日报，有哪些需要我重点关注的？')}>
                    <Sparkles className="h-4 w-4" />
                    <span className="text-sm">继续追问日报细节</span>
                  </Button>
                </div>
              </div>
            </ScrollArea>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
