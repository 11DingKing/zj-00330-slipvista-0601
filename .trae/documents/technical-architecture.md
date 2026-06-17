## 1. 架构设计

```mermaid
graph TB
    subgraph "前端应用层"
        A["大屏主页面 (Dashboard)"]
        B["城区下钻弹窗 (DistrictModal)"]
    end

    subgraph "组件层"
        C1["顶部标题栏 HeaderBar"]
        C2["仪表盘 GaugeChart"]
        C3["城区排名条 DistrictRanking"]
        C4["材料占比环图 MaterialPie"]
        C5["趋势折线图 TrendLine"]
        C6["投诉对比柱状图 ComplaintBar"]
        C7["完工播报列表 CompletionList"]
    end

    subgraph "状态与数据层"
        D1["Zustand 全局状态管理"]
        D2["localStorage 数据持久化"]
        D3["演示数据生成器"]
    end

    subgraph "工具与Hook层"
        E1["数据处理工具函数"]
        E2["数字动画 Hook"]
        E3["定时器 Hook"]
        E4["滚动动画 Hook"]
    end

    subgraph "UI基础层"
        F1["ECharts 图表库"]
        F2["Tailwind CSS 样式"]
        F3["Lucide React 图标"]
    end

    A --> C1
    A --> C2
    A --> C3
    A --> C4
    A --> C5
    A --> C6
    A --> C7
    A --> B

    C1 --> D1
    C2 --> D1
    C3 --> D1
    C4 --> D1
    C5 --> D1
    C6 --> D1
    C7 --> D1
    B --> D1

    D1 --> D2
    D1 --> D3
    D1 --> E1

    C2 --> E2
    C7 --> E4
    A --> E3

    C2 --> F1
    C3 --> F1
    C4 --> F1
    C5 --> F1
    C6 --> F1
```

## 2. 技术说明

- **前端框架**：React 18 + TypeScript
- **构建工具**：Vite
- **样式方案**：Tailwind CSS 3（自定义主题色、动画配置）
- **状态管理**：Zustand（轻量级状态管理，支持持久化中间件）
- **图表库**：ECharts 5（功能强大的可视化图表库，支持多种图表类型）
- **图标库**：Lucide React（现代化SVG图标）
- **数据持久化**：浏览器 localStorage（JSON序列化存储）
- **后端**：无（纯前端应用，数据完全存储在浏览器本地）
- **数据库**：无（使用 localStorage 模拟数据存储）

## 3. 路由定义

| 路由 | 用途 |
|-------|---------|
| / | 数据大屏主页（唯一页面，所有内容在单页展示） |

本应用为单页大屏展示，无复杂路由需求，城区下钻通过弹窗组件实现。

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    DISTRICT ||--o{ CROSSING : contains
    DISTRICT {
        string id PK
        string name
        number totalCrossings
    }
    CROSSING {
        string id PK
        string districtId FK
        string name
        string status
        string material
        number area
        string completedAt
        number complaintsBefore
        number complaintsAfter
    }
    MATERIAL {
        string id PK
        string name
        string color
    }
```

### 4.2 核心数据结构

```typescript
// 城区
interface District {
  id: string;
  name: string;
  totalCrossings: number; // 该城区总路口数
}

// 路口
interface Crossing {
  id: string;
  districtId: string;
  name: string;            // 路口名称
  status: 'completed' | 'inProgress' | 'pending';
  material: string;        // 使用的材料ID
  area: number;            // 改造面积（平方米）
  completedAt: string;     // 完成时间 ISO字符串
  complaintsBefore: number; // 改造前投诉数
  complaintsAfter: number;  // 改造后投诉数
}

// 材料类型
interface Material {
  id: string;
  name: string;
  color: string;
}

// 月度统计
interface MonthlyStats {
  month: string;           // 'YYYY-MM' 格式
  count: number;           // 当月新增完成数
}

// 应用全局状态
interface AppState {
  districts: District[];
  crossings: Crossing[];
  materials: Material[];
  timeRange: 'week' | 'month';  // 统计口径
  selectedDistrictId: string | null;
  lastUpdated: number;
}
```

### 4.3 localStorage 存储方案

- **存储键名**：`zebra-crossing-dashboard-data`
- **存储格式**：JSON 序列化的完整应用状态
- **初始化逻辑**：应用启动时检测 localStorage 是否存在数据，不存在则调用演示数据生成器
- **持久化时机**：每次 Zustand 状态变更时自动同步到 localStorage（使用 persist 中间件）

## 5. 项目目录结构

```
src/
├── components/
│   ├── HeaderBar.tsx          # 顶部标题栏（动态时间、口径切换）
│   ├── GaugeChart.tsx         # 仪表盘组件
│   ├── DistrictRanking.tsx    # 城区横向排名条
│   ├── MaterialPie.tsx        # 材料占比环形图
│   ├── TrendLine.tsx          # 趋势折线图
│   ├── ComplaintBar.tsx       # 投诉对比柱状图
│   ├── CompletionList.tsx     # 完工播报滚动列表
│   └── DistrictModal.tsx      # 城区下钻详情弹窗
├── hooks/
│   ├── useCountUp.ts          # 数字滚动动画Hook
│   ├── useAutoRefresh.ts      # 自动刷新定时器Hook
│   └── useMarquee.ts          # 无缝滚动Hook
├── store/
│   └── useDashboardStore.ts   # Zustand状态管理（含持久化）
├── utils/
│   ├── mockData.ts            # 演示数据生成器
│   ├── dataProcessor.ts       # 数据计算与聚合工具
│   └── formatters.ts          # 日期、数字格式化工具
├── types/
│   └── index.ts               # TypeScript类型定义
├── pages/
│   └── Dashboard.tsx          # 主页面
├── App.tsx
├── main.tsx
└── index.css
```
