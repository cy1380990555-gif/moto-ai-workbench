import type {
  User,
  ChatMessage,
  InsightItem,
  MorningBrief,
  KPIItem,
  AnomalyItem,
  ActionItem,
  Agent,
  AgentEvent,
  SidebarItem,
  ChatHistoryItem,
  StoreSalesData,
  CampaignDraft,
  WorkOrder,
} from './types'

// ===== Current User =====
export const currentUser: User = {
  id: 'u1',
  name: '李总监',
  role: 'manager',
  avatar: '',
  department: '华东区营销中心',
}

// ===== Sidebar =====
export const sidebarDomains: SidebarItem[] = [
  { id: 'workbench', label: '工作台', icon: 'Home', domain: 'workbench' },
  { id: 'marketing', label: '营销', icon: 'Megaphone', domain: 'marketing', badge: 3 },
  { id: 'sales', label: '销售', icon: 'TrendingUp', domain: 'sales' },
  { id: 'service', label: '售后', icon: 'Wrench', domain: 'service', badge: 5 },
  { id: 'operations', label: '运营', icon: 'Users', domain: 'operations' },
  { id: 'decision', label: '决策', icon: 'BarChart3', domain: 'decision' },
  { id: 'agents', label: 'Agent监控', icon: 'Bot', domain: 'agents', badge: 2 },
]

export const chatHistory: ChatHistoryItem[] = [
  { id: 'ch1', title: '华东区本月销售分析', date: '10:32', group: 'today' },
  { id: 'ch2', title: '618活动方案确认', date: '09:15', group: 'today' },
  { id: 'ch3', title: '杭州门店库存预警', date: '昨天', group: 'yesterday' },
  { id: 'ch4', title: '售后工单周报', date: '昨天', group: 'yesterday' },
  { id: 'ch5', title: 'Q2营销复盘报告', date: '6月10日', group: 'past' },
  { id: 'ch6', title: '新品试驾活动规划', date: '6月8日', group: 'past' },
]

// ===== Chat Messages =====
export const mockMessages: ChatMessage[] = [
  {
    id: 'm1',
    role: 'user',
    content: '帮我看看华东区上个月各门店的销售情况，哪些门店表现最好？',
    timestamp: new Date('2026-06-13T10:30:00'),
  },
  {
    id: 'm2',
    role: 'assistant',
    content: '以下是华东区5月份各门店销售数据汇总：',
    timestamp: new Date('2026-06-13T10:30:05'),
    resultCards: [
      {
        id: 'rc1',
        type: 'data-table',
        title: '华东区5月门店销售排名',
        data: {
          columns: ['排名', '门店', '销量', '营收(万)', '环比增长'],
          rows: [
            ['1', '上海旗舰店', 186, 558, '+12.3%'],
            ['2', '杭州西湖店', 152, 456, '+8.7%'],
            ['3', '南京新街口店', 138, 414, '+15.2%'],
            ['4', '苏州工业园店', 121, 363, '-2.1%'],
            ['5', '无锡太湖店', 98, 294, '+5.6%'],
          ],
        },
        actions: [
          { id: 'a1', label: '查看详细数据', variant: 'secondary' },
          { id: 'a2', label: '导出报表', variant: 'ghost' },
          { id: 'a3', label: '下钻苏州店', variant: 'primary' },
        ],
      },
      {
        id: 'rc2',
        type: 'chart',
        title: '华东区5月门店销量对比',
        data: { chartType: 'store-compare' },
      },
    ],
  },
]

export const emptyMessages: ChatMessage[] = []

// ===== Suggestion Chips =====
export const suggestionChips = [
  { id: 'sc1', label: '查看今日销售概览', icon: 'BarChart3' },
  { id: 'sc2', label: '生成营销活动方案', icon: 'Megaphone' },
  { id: 'sc3', label: '处理待办工单', icon: 'Wrench' },
  { id: 'sc4', label: '分析舆情动态', icon: 'Globe' },
  { id: 'sc5', label: '查看库存预警', icon: 'Package' },
  { id: 'sc6', label: '今日晨会日报', icon: 'Calendar' },
]

// ===== Insights =====
export const mockInsights: InsightItem[] = [
  {
    id: 'i1',
    type: 'alert',
    title: '苏州店销量环比下降',
    description: '苏州工业园店5月销量环比下降2.1%，连续2周低于预期目标',
    severity: 'warning',
    timestamp: new Date('2026-06-13T08:00:00'),
  },
  {
    id: 'i2',
    type: 'metric',
    title: '今日线索数',
    description: '截至目前新增线索42条',
    value: '42',
    change: 18,
    timestamp: new Date('2026-06-13T10:00:00'),
  },
  {
    id: 'i3',
    type: 'alert',
    title: 'XX300红色库存告急',
    description: '华东区总库存仅剩12台，按当前销量预计5天后断货',
    severity: 'critical',
    timestamp: new Date('2026-06-13T07:30:00'),
  },
  {
    id: 'i4',
    type: 'suggestion',
    title: '建议关注"摩旅"话题',
    description: '近3天社媒"摩旅"话题热度上升230%，建议生成相关内容',
    timestamp: new Date('2026-06-13T09:00:00'),
  },
  {
    id: 'i5',
    type: 'metric',
    title: '今日到店客流',
    description: '华东区累计到店客流',
    value: '187',
    change: -5,
    timestamp: new Date('2026-06-13T10:00:00'),
  },
]

// ===== Morning Brief =====
export const mockBriefManager: MorningBrief = {
  id: 'mb1',
  role: 'manager',
  date: '2026-06-13',
  summary: '华东区昨日整体表现平稳，需重点关注苏州门店销量下滑和XX300红色库存告急两个问题。今日有3个待审批事项和2场试驾活动。',
  kpis: [
    { id: 'k1', name: '昨日销量', value: '67', change: 3.1, unit: '台', trend: 'up', category: '销售' },
    { id: 'k2', name: '本月累计', value: '892', change: 8.5, unit: '台', trend: 'up', category: '销售' },
    { id: 'k3', name: '新增线索', value: '42', change: 18, unit: '条', trend: 'up', category: '销售' },
    { id: 'k4', name: '到店客流', value: '187', change: -5, unit: '人', trend: 'down', category: '运营' },
    { id: 'k5', name: '工单完成率', value: '94', change: 2, unit: '%', trend: 'up', category: '售后' },
    { id: 'k6', name: '客户满意度', value: '4.6', change: 0.1, unit: '分', trend: 'up', category: '售后' },
  ],
  anomalies: [
    {
      id: 'an1',
      title: '苏州工业园店销量连续下滑',
      description: '连续2周低于目标，环比下降2.1%，主因竞品XX品牌新店开业分流',
      severity: 'warning',
      domain: '销售',
      affectedStores: ['苏州工业园店'],
      suggestion: '建议本周安排区域经理实地调研，评估竞品影响并制定应对策略',
    },
    {
      id: 'an2',
      title: 'XX300红色款华东区库存告急',
      description: '当前库存12台，按日均4台的销量预计3天后断货',
      severity: 'critical',
      domain: '库存',
      suggestion: '已自动生成补货建议单（30台），建议立即审批',
    },
  ],
  actions: [
    { id: 'ac1', title: '审批XX300补货单', description: '华东区XX300红色30台补货申请', priority: 'high', status: 'pending', domain: '库存' },
    { id: 'ac2', title: '确认618活动方案', description: '华东区618促销活动最终方案待确认', priority: 'high', status: 'pending', domain: '营销' },
    { id: 'ac3', title: '跟进苏州店调研', description: '安排本周实地调研苏州工业园店', priority: 'medium', status: 'pending', domain: '销售' },
  ],
}

export const mockBriefExecutive: MorningBrief = {
  ...mockBriefManager,
  role: 'executive',
  summary: '集团昨日全国销量312台，环比+4.2%。华东区表现最佳，西北区需关注。本季度目标完成率达78%。',
  kpis: [
    { id: 'ek1', name: '全国日销量', value: '312', change: 4.2, unit: '台', trend: 'up', category: '全局' },
    { id: 'ek2', name: '季度完成率', value: '78', change: 2, unit: '%', trend: 'up', category: '全局' },
    { id: 'ek3', name: '总营收', value: '2.8', change: 5.1, unit: '亿', trend: 'up', category: '财务' },
    { id: 'ek4', name: '客户NPS', value: '72', change: 3, unit: '分', trend: 'up', category: '品牌' },
  ],
}

export const mockBriefStore: MorningBrief = {
  ...mockBriefManager,
  role: 'store',
  summary: '今日有5位高意向客户待跟进，XX300试驾车已就绪。下午2点有预约试驾，请提前准备。',
  kpis: [
    { id: 'sk1', name: '今日预约试驾', value: '3', change: 0, unit: '组', trend: 'stable', category: '今日' },
    { id: 'sk2', name: '待跟进客户', value: '5', change: 2, unit: '人', trend: 'up', category: '今日' },
    { id: 'sk3', name: '本月销量', value: '48', change: 12, unit: '台', trend: 'up', category: '本月' },
    { id: 'sk4', name: '待处理工单', value: '2', change: -1, unit: '单', trend: 'down', category: '售后' },
  ],
}

// ===== Business Ops =====
export const mockSalesData: StoreSalesData[] = [
  { storeName: '上海旗舰店', salesVolume: 186, revenue: 558, growth: 12.3, topModel: 'XX500' },
  { storeName: '杭州西湖店', salesVolume: 152, revenue: 456, growth: 8.7, topModel: 'XX300' },
  { storeName: '南京新街口店', salesVolume: 138, revenue: 414, growth: 15.2, topModel: 'XX500' },
  { storeName: '苏州工业园店', salesVolume: 121, revenue: 363, growth: -2.1, topModel: 'XX300' },
  { storeName: '无锡太湖店', salesVolume: 98, revenue: 294, growth: 5.6, topModel: 'XX250' },
]

export const mockCampaign: CampaignDraft = {
  id: 'cp1',
  name: '618骑行季促销',
  type: '季节性促销',
  dateRange: '2026-06-15 ~ 2026-06-20',
  targetStores: ['上海旗舰店', '杭州西湖店', '南京新街口店'],
  budget: 50000,
  description: '针对XX300和XX500车型推出618骑行季促销活动，包含试驾送礼、分期免息、老客户置换补贴三重优惠。',
  status: 'draft',
}

export const mockWorkOrders: WorkOrder[] = [
  {
    id: 'wo1',
    orderNo: 'WO-20260613-001',
    customerName: '王建国',
    motorcycleModel: 'XX300',
    issue: '发动机异响，低速时有明显震动',
    status: 'diagnosing',
    priority: 'high',
    assignee: '张师傅',
    createdAt: new Date('2026-06-13T08:30:00'),
    aiDiagnosis: '根据描述和同车型历史数据，可能原因：1) 气门间隙异常（概率65%）2) 曲轴轴承磨损（概率25%）3) 链条张紧器松动（概率10%）。建议先检查气门间隙。',
  },
  {
    id: 'wo2',
    orderNo: 'WO-20260613-002',
    customerName: '李明',
    motorcycleModel: 'XX500',
    issue: '前刹车片异响',
    status: 'pending',
    priority: 'normal',
    createdAt: new Date('2026-06-13T09:15:00'),
    aiDiagnosis: '前刹车片磨损至极限的可能性较高（概率80%）。建议检查前刹车片厚度，如需更换，备件库存充足（当前库存23套）。',
  },
]

// ===== Agent Monitor =====
export const mockAgents: Agent[] = [
  {
    id: 'ag1',
    name: '舆情监控Agent',
    type: 'sentiment',
    status: 'running',
    lastEvent: '检测到微博话题#摩旅日记#热度上升',
    lastEventTime: new Date('2026-06-13T10:15:00'),
    todayActions: 28,
    successRate: 96.5,
    description: '7×24监控社媒、论坛、评论区，识别品牌相关舆情并自动分类',
  },
  {
    id: 'ag2',
    name: '库存预警Agent',
    type: 'inventory',
    status: 'running',
    lastEvent: 'XX300红色华东区库存降至12台，已生成补货建议',
    lastEventTime: new Date('2026-06-13T07:30:00'),
    todayActions: 15,
    successRate: 99.2,
    description: '实时监控各门店库存水位，预测断货风险并自动生成补货建议',
  },
  {
    id: 'ag3',
    name: '工单调度Agent',
    type: 'workorder',
    status: 'running',
    lastEvent: 'WO-001已分配给张师傅（技能匹配+空闲）',
    lastEventTime: new Date('2026-06-13T09:00:00'),
    todayActions: 8,
    successRate: 94.1,
    description: '根据技师技能、工单类型和紧急程度自动分配售后工单',
  },
  {
    id: 'ag4',
    name: '内容创作Agent',
    type: 'content',
    status: 'idle',
    lastEvent: '等待舆情Agent触发下一轮内容创作',
    lastEventTime: new Date('2026-06-13T06:00:00'),
    todayActions: 3,
    successRate: 88.7,
    description: '根据热点趋势和品牌调性自动生成营销图文、短视频脚本和销售话术',
  },
  {
    id: 'ag5',
    name: '线索跟进Agent',
    type: 'leads',
    status: 'error',
    lastEvent: '企微API连接超时，部分线索同步延迟',
    lastEventTime: new Date('2026-06-13T09:45:00'),
    todayActions: 42,
    successRate: 82.3,
    description: '自动追踪客户线索，生成跟进建议和话术，提醒门店及时联系',
  },
]

export const mockAgentEvents: AgentEvent[] = [
  {
    id: 'ae1',
    agentId: 'ag1',
    type: 'action',
    title: '生成舆情简报',
    description: '自动生成"摩旅话题热度分析"简报，已推送至内容创作Agent',
    timestamp: new Date('2026-06-13T10:15:00'),
    autoResolved: true,
  },
  {
    id: 'ae2',
    agentId: 'ag2',
    type: 'alert',
    title: '库存预警：XX300红色',
    description: '华东区库存12台，预计3天后断货，已生成30台补货建议单待审批',
    timestamp: new Date('2026-06-13T07:30:00'),
    autoResolved: false,
  },
  {
    id: 'ae3',
    agentId: 'ag3',
    type: 'decision',
    title: '工单自动分配',
    description: 'WO-20260613-001 已分配给张师傅（气门间隙检查专长+当前空闲）',
    timestamp: new Date('2026-06-13T09:00:00'),
    autoResolved: true,
  },
  {
    id: 'ae4',
    agentId: 'ag5',
    type: 'error',
    title: '企微API连接异常',
    description: '连接超时导致12条线索同步延迟，已重试3次未恢复',
    timestamp: new Date('2026-06-13T09:45:00'),
    autoResolved: false,
  },
  {
    id: 'ae5',
    agentId: 'ag1',
    type: 'action',
    title: '负面舆情预警',
    description: '某论坛出现"XX500漏油"帖子，情感评分-0.7，已触发客服介入流程',
    timestamp: new Date('2026-06-13T08:20:00'),
    autoResolved: false,
  },
]
