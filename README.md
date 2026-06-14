# MotoAI 营销服工作台

面向摩托车行业的 AI Native 营销-销售-服务智能工作平台。通过自然语言对话驱动业务操作，集成晨会日报、Agent 监控、库存预警等核心场景。

## 功能概览

**主工作台 (Workbench)** — AI 对话式交互，支持营销、销售、售后、运营、决策五大领域助手，SSE 流式输出

**AI 晨会日报** — 按角色（高层/管理层/门店）自动生成每日数据摘要、KPI 看板、异常预警和行动建议

**对话式业务操作** — 自然语言完成查数据、做方案、审批流程等结构化业务操作，返回可交互的结果卡片

**Agent 监控** — 实时查看舆情监控、库存管理、工单分配、内容生成、线索培育五大 Agent 的运行状态和事件

**门店移动端** — 门店员工视角的轻量级工作台，含今日任务、库存查询、客户跟进

## 技术栈

- **React 19** + **TypeScript** + **Vite 8**
- **Tailwind CSS v4** + **shadcn/ui** (Radix UI primitives)
- **Recharts** 数据可视化
- **Zustand** 状态管理
- **React Router v7** 路由

## 快速开始

### 环境要求

- Node.js 18+
- 后端服务已启动（见 [moto-ai-server](https://github.com/cy1380990555-gif/moto-ai-server)）

### 安装与运行

```bash
# 克隆仓库
git clone https://github.com/cy1380990555-gif/moto-ai-workbench.git
cd moto-ai-workbench

# 安装依赖
npm install

# 启动开发服务器（默认端口 5173）
npm run dev
```

### 环境变量

在项目根目录创建 `.env` 文件：

```env
# 后端 API 地址（默认 http://localhost:3099）
VITE_API_URL=http://localhost:3099
```

### 构建生产版本

```bash
npm run build
npm run preview  # 预览构建产物
```

构建产物在 `dist/` 目录，可直接部署到任意静态托管服务。

## 项目结构

```
src/
├── components/        # 共享 UI 组件 + 图表组件
│   ├── ui/            # shadcn/ui 基础组件
│   └── charts.tsx     # Recharts 图表封装
├── flows/             # 按业务流组织的页面组件
│   ├── workbench/     # 主工作台
│   ├── morning-brief/ # AI 晨会日报
│   ├── business-ops/  # 对话式业务操作
│   ├── agent-monitor/ # Agent 监控
│   ├── mobile-store/  # 门店移动端
│   └── shared/        # 共享类型 + Mock 数据
├── hooks/             # 自定义 hooks（动画等）
├── lib/               # 工具函数 + API 客户端
├── stores/            # Zustand 状态管理
├── App.tsx            # 路由配置 + 底部导航
└── main.tsx           # 入口文件
```

## 在线部署

### Vercel 部署

1. Fork 本仓库
2. 在 [Vercel](https://vercel.com) 导入项目
3. 设置环境变量 `VITE_API_URL` 指向你的后端地址
4. 点击 Deploy

### Docker 部署

```bash
docker build -t moto-ai-workbench .
docker run -p 80:80 -e VITE_API_URL=http://your-backend:3099 moto-ai-workbench
```

或使用 docker-compose 一键启动前后端（见下方）。

## Docker Compose 一键启动

在项目根目录创建 `docker-compose.yml`（或从 [moto-ai-server](https://github.com/cy1380990555-gif/moto-ai-server) 仓库获取）：

```bash
# 克隆后端仓库（含 docker-compose 编排文件）
git clone https://github.com/cy1380990555-gif/moto-ai-server.git
cd moto-ai-server

# 一键启动前后端
docker compose up -d

# 访问
# 前端: http://localhost
# 后端: http://localhost:3099
```

## 许可

MIT
