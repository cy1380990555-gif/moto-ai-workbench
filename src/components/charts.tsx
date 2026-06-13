/**
 * Shared chart components using recharts
 * Used across morning brief, workbench, and business ops flows
 */
import { useMemo } from 'react'
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

// ===== Theme Colors =====
const COLORS = {
  primary: '#171717',
  muted: '#737373',
  accent: '#3b82f6',
  success: '#22c55e',
  warning: '#f59e0b',
  destructive: '#ef4444',
  chart: ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'],
}

// ===== Sales Trend Chart =====
interface SalesTrendData {
  period: string
  sales: number
  target?: number
}

export function SalesTrendChart({ data, title = '销售趋势' }: { data: SalesTrendData[]; title?: string }) {
  return (
    <Card className="border-border/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
            <defs>
              <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={COLORS.accent} stopOpacity={0.15} />
                <stop offset="95%" stopColor={COLORS.accent} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
            <XAxis dataKey="period" tick={{ fontSize: 11, fill: COLORS.muted }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: COLORS.muted }} axisLine={false} tickLine={false} width={40} />
            <Tooltip
              contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid var(--color-border)', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
            />
            {data.some(d => d.target !== undefined) && (
              <Line type="monotone" dataKey="target" stroke={COLORS.muted} strokeDasharray="4 4" dot={false} name="目标" />
            )}
            <Area type="monotone" dataKey="sales" stroke={COLORS.accent} fill="url(#salesGradient)" strokeWidth={2} name="销量" />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// ===== Store Comparison Bar Chart =====
interface StoreCompareData {
  store: string
  value: number
  growth?: number
}

export function StoreCompareChart({ data, title = '门店对比' }: { data: StoreCompareData[]; title?: string }) {
  return (
    <Card className="border-border/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
            <XAxis dataKey="store" tick={{ fontSize: 10, fill: COLORS.muted }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: COLORS.muted }} axisLine={false} tickLine={false} width={40} />
            <Tooltip
              contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid var(--color-border)', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
            />
            <Bar dataKey="value" fill={COLORS.accent} radius={[4, 4, 0, 0]} name="销量" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// ===== KPI Sparkline =====
interface SparklineData {
  value: number
}

export function KPISparkline({ data, color = COLORS.accent, height = 32 }: { data: SparklineData[]; color?: string; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
        <Line type="monotone" dataKey="value" stroke={color} strokeWidth={1.5} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  )
}

// ===== Distribution Pie Chart =====
interface PieSlice {
  name: string
  value: number
}

export function DistributionChart({ data, title = '分布' }: { data: PieSlice[]; title?: string }) {
  return (
    <Card className="border-border/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={2} dataKey="value">
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS.chart[i % COLORS.chart.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid var(--color-border)' }} />
            <Legend iconSize={8} wrapperStyle={{ fontSize: 11 }} />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// ===== Mock Data Generators =====

// Simple seeded pseudo-random for stable mock data
function seededRandom(seed: number): () => number {
  let s = seed
  return () => {
    s = (s * 16807 + 0) % 2147483647
    return (s - 1) / 2147483646
  }
}

export function generateSalesTrend(days = 7): SalesTrendData[] {
  const periods = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
  const rand = seededRandom(42)
  return periods.slice(0, days).map((period) => ({
    period,
    sales: Math.floor(rand() * 40) + 60,
    target: Math.floor(rand() * 10) + 80,
  }))
}

export function generateStoreCompare(): StoreCompareData[] {
  return [
    { store: '上海旗舰', value: 186, growth: 12.3 },
    { store: '杭州西湖', value: 152, growth: 8.7 },
    { store: '南京新街口', value: 138, growth: 15.2 },
    { store: '苏州工业园', value: 121, growth: -2.1 },
    { store: '无锡太湖', value: 98, growth: 5.6 },
  ]
}

export function generateSparkline(points = 12): SparklineData[] {
  const rand = seededRandom(123)
  let val = 50
  return Array.from({ length: points }, () => {
    val += (rand() - 0.45) * 10
    return { value: Math.max(20, Math.min(80, val)) }
  })
}

export function generateModelDistribution(): PieSlice[] {
  return [
    { name: 'XX250', value: 35 },
    { name: 'XX300', value: 28 },
    { name: 'XX500', value: 22 },
    { name: '其他', value: 15 },
  ]
}
