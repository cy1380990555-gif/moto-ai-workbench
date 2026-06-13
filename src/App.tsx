import { Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import {
  Home, Calendar, MessageSquare, Bot, Smartphone,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import Workbench from './flows/workbench/workbench'
import MorningBriefView from './flows/morning-brief/morning-brief'
import BusinessOps from './flows/business-ops/business-ops'
import AgentMonitor from './flows/agent-monitor/agent-monitor'
import MobileStore from './flows/mobile-store/mobile-store'

const flowNav = [
  { path: '/', label: '主工作台', icon: Home },
  { path: '/morning-brief', label: 'AI晨会日报', icon: Calendar },
  { path: '/business-ops', label: '对话式操作', icon: MessageSquare },
  { path: '/agent-monitor', label: 'Agent监控', icon: Bot },
  { path: '/mobile-store', label: '门店移动端', icon: Smartphone },
]

function FlowSelector() {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
      <div className="flex items-center gap-1 rounded-full border border-border bg-background/95 backdrop-blur-sm px-2 py-1.5 shadow-lg">
        {flowNav.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path
          return (
            <Button
              key={item.path}
              variant={isActive ? 'default' : 'ghost'}
              size="sm"
              className={cn(
                'rounded-full gap-1.5 text-xs',
                isActive && 'shadow-sm'
              )}
              onClick={() => navigate(item.path)}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </Button>
          )
        })}
      </div>
    </div>
  )
}

export default function App() {
  const navigate = useNavigate()

  return (
    <div className="h-screen flex flex-col bg-background">
      <Routes>
        <Route path="/" element={<Workbench />} />
        <Route
          path="/morning-brief"
          element={
            <MorningBriefView
              onBack={() => navigate('/')}
              onChatAction={(text) => navigate('/', { state: { initialMessage: text } })}
            />
          }
        />
        <Route path="/business-ops" element={<BusinessOps onBack={() => navigate('/')} />} />
        <Route path="/agent-monitor" element={<AgentMonitor onBack={() => navigate('/')} />} />
        <Route path="/mobile-store" element={<MobileStore onBack={() => navigate('/')} />} />
      </Routes>
      <FlowSelector />
    </div>
  )
}
