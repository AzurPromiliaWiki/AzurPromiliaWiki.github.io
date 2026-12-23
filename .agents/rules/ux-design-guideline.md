---
trigger: model_decision
description: Material Design 3 (MD3) UX design guideline for AzurPromiliaWiki — defines visual tokens, page archetypes, section/container decision rules, shared UI primitives, and interaction standards for all future pages and components.
---

# AzurPromiliaWiki — Material Design 3 UX Design Guideline

> **适用范围**：`src/pages/`、`src/components/wiki/`、`src/components/layout/` 及 `src/styles/layout.css`  
> **技术栈基线**：React 19 + `material/react`（MD3 Web Components）+ `--mtrl-sys-*` 系统令牌 + `src/styles/layout.css` + `lucide-react`  
> **产品约束**：纯只读游戏资料站、四语言（`zh` / `zh-tw` / `ja` / `en`）、默认亮色 + 暗色模式、**禁止 `+N` 列表截断**、官方稀有度色彩语义（`rarity-1` ~ `rarity-5`）

---

## 1. 核心设计原则

1. **色调分层优先于边框套娃（Tonal Separation Over Borders）**  
   使用 MD3 `surface` → `surface-container-low` → `surface-container` → `surface-container-high` 表达层级，而不是不断嵌套带边框的盒子。页面最多允许 **2 层内容容器**。
2. **章节标题在外，实体标题在内（Chapter Outside, Entity Inside）**  
   - **章节标题（Section Heading）** 永远位于内容容器**外部**，直接坐落在页面画布上，作为扫视锚点。
   - **实体标题（Item/Card Title）** 永远位于卡片**内部**，仅用于“可独立成项的单个对象”（如：某一个技能、某一个关卡、某一条配方、某一段故事）。
3. **一种数据形态，唯一一种载体（One Data Shape, One Container）**  
   全站对相同结构的数据使用一致容器：多维对比用 `DataTable`，可跳转对象用 `InteractiveCard`，独立复合单项用 `SectionCard`，非交互明细用 `.static-list`。
4. **公共原语组合优先于内联覆盖（Composition Over Inline Styling）**  
   业务组件优先通过组合 `src/components/wiki/` 下的共享原语与 MD3 语义类构建，避免散落硬编码字号、字重、圆角、padding 与颜色。

---

## 2. 视觉与令牌规范（L1）

### 2.1 Surface 层级（正序使用，严禁反转）

| 层级 | MD3 Token / 类名 | 语义与用途 | 边框 / 圆角 | 典型例子 |
| :--- | :--- | :--- | :--- | :--- |
| **L0 页面画布** | `--mtrl-sys-color-surface` | 页面背景、`app-main` | 无边框 | 所有页面底色、`WikiSection` 标题层 |
| **L1 导航铬** | `surface-container-low` / `-container` | Sidebar（low）、Header（container） | 单侧 `outline-variant` | `WikiLayout` 框架 |
| **L1 内容容器** | `.wiki-card` / `.wiki-interactive-card` (`surface-container-low`) | 主卡片、独立实体卡、可点击导航卡、提示条（`.subtle`） | `1px solid outline-variant` / `16px` | 技能卡、关卡卡、配方卡、剧情卡、Hub 卡、推荐关联卡 |
| **L2 嵌套子项** | `.wiki-subcard` (`surface-container`) | **仅限 L1 卡片内部的二级子项** | `1px solid outline-variant` / `12px` | 突破节点、套装效果条、关卡 Buff、星级奖励、家园天赋卡 |
| **L3 徽章与微件** | `surface-container-high` / Tonal Container | 缩略图、Pill/Chip、Inline Param | 无边框或浅 `outline-variant` | `RarityThumb`、`md-pill`、`EntityLink` |

> **双主题媒体底色与稀有度规则**：
> - 透明图标/技能图标与深色封面容器统一使用 `--wiki-media-backdrop`（配合 `.icon-backdrop` / `.wiki-card-media.dark-backdrop`）或 `--wiki-media-stage`，禁止硬编码 `#111`、`#18181b` 等色值。
> - 稀有度色调（`rarity-1` ~ `rarity-5`）仅用于 `RarityThumb`、`RarityPill` 及需要区分稀有度的卡片（如 `SectionCard rarity={...}`），确保亮/暗两套主题对比度清晰。

### 2.2 MD3 排版字阶

优先使用 `src/styles/layout.css` 中的语义字阶类，不使用 `13px`、`15px`、`18px` 等非标字号：

| 类名 | 字号 / 行高 / 字重 | HTML 标签 | 用途 |
| :--- | :--- | :--- | :--- |
| `.t-display-sm` | `36px / 44px / 400` | `<h1>` | 仅限首页主标题 |
| `.t-headline-md` | `28px / 36px / 400` | `<h1>` | 模块列表页、Hub 页、详情页、404 页标题 |
| `.t-headline-sm` | `24px / 32px / 400` | `<h1>` / `<h2>` | 空状态标题、概率 KPI 大数字（配 `.num`） |
| `.t-title-lg` | `22px / 28px / 400` | `<h2>` | 大型分组/参考区总标题（`WikiSection level="major"`） |
| `.t-title-md` | `16px / 24px / 500` | `<h2>` | **标准章节标题（`WikiSection`）**、Hub 卡标题 |
| `.t-title-sm` | `14px / 20px / 500` | `<h3>` | **实体卡片标题（`SectionCard` / `InteractiveCard`）** |
| `.t-body-lg` | `16px / 24px / 400` | `<p>` | 长文阅读、首页副标题 |
| `.t-body-md` | `14px / 20px / 400` | `<p>` / `<td>` | 默认正文、描述、表格单元格 |
| `.t-body-sm` | `12px / 16px / 400` | `<p>` / `<span>` | 辅助说明、Hint、次要文本 |
| `.t-label-lg` | `14px / 20px / 500` | `<label>` / `<button>` | 导航项、筛选组标签、按钮、Tab |
| `.t-label-md` | `12px / 16px / 500` | `<span>` / `<th>` | 上眉标（Eyebrow）、`FieldGroup` 标签、表头、Pill、KV key |
| `.t-label-sm` | `11px / 16px / 500` | `<span>` | 极紧凑编号/角标（如 `#001`、`Lv.1` 徽标） |

- 数值、等级、概率、日期时间、图鉴编号、表格数字列统一添加 `.num`（`font-variant-numeric: tabular-nums`）；需要等宽字符区分 ID 时叠加 `.mono`。

### 2.3 间距与圆角节奏

使用 `8px` 基础网格令牌（`--wiki-space-1` ~ `--wiki-space-8`）：
- `4px`（`space-1`）：图标与文字微距、紧密标签间隔
- `8px`（`space-2`）：Chip/Pill 组间距、卡片内紧凑元素间距
- `12px`（`space-3`）：Grid 间距、`WikiSection` 标题与内容间距、`SectionCard` 内部要素间距
- `16px`（`space-4`）：L1 卡片默认内边距、同级卡片纵向间距（`.stack`）
- `24px`（`space-6`）：相邻 `WikiSection` 间距（`.stack-lg`）、`PageHeader` 底部间距
- `32px`（`space-8`）：主内容与 `level="major"` 大分区之间的间距

圆角：L1 Card `16px`、L2 Subcard / TableWrap / Accordion / Thumb `12px`、Inline Param `6px`、Pill/Chip/NavItem `9999px`。  
内容区最大宽度：`1180px`；响应式断点：移动端 `<600px`、平板 `600px–1023px`、桌面 `>=1024px`。

---

## 3. 页面原型规范（L2）

每个新路由应归入以下 5 种标准原型之一：

1. **首页原型（Home）**：Hero（`.t-display-sm` + 副标题 + 主/次操作按钮）→ 3 列 `InteractiveCard` 模块入口网格。
2. **聚合导航页（Hub）**：`PageHeader` → `ModuleHubGrid`（2 列 `InteractiveCard`，含标题、描述、计数徽章与右箭头）。
3. **条目列表页（List）**：`PageHeader` → `SubPageNavChips`（如有子分类）→ `FilterBar`（如有筛选）→ `.list-surface` + `EntryCard`（或 `InteractiveCard` 网格） / `EmptyContentState` → 可选 `WikiSection level="major"`（系统参考区）。
4. **实体详情页（Detail）**：`DetailHeader`（面包屑 + 图标/立绘 + 上眉标 + 核心微标 + `h1` + 可选滚动 `Tabs`）→ `tabpanel` 纵向堆叠 `WikiSection`（默认 `overview` Tab 顺序：封面 → 主图/简介/基本信息 → 获取来源/核心总览 → 推荐关联）。
5. **状态页（Status）**：居中 `StatePanel`（图标框 + 可选错误码 + 标题 + 描述 + 可选提示 pill + 主操作按钮）。

### 面包屑、上眉标与分割线规则
- **面包屑**：每个页面有且仅有一处 `<Breadcrumbs />`，由 `PageHeader` 或 `DetailHeader` 统一渲染，页面主体禁止再手写 `<nav aria-label="Breadcrumb">`。
- **Category 上眉标**：`PageHeader` 与 `DetailHeader` 统一使用纯色 `.primary-text.t-label-md` 上眉标，把 `md-pill accent` 留给真正的业务属性/标签值。
- **分割线（`<Divider />`）**：仅用于 3 个位置——① `DetailHeader` 与 `Tabs` 的结构边界；② `WikiSection level="major"`（样式自动渲染顶部分割线）；③ 同一张 L1 卡片内部区分头部摘要与下属子列表。其余同级 `WikiSection` 之间仅用 `gap: 24px`（`.stack-lg`）。

---

## 4. 区块与容器决策树（L3）

新增任何内容区块时，按以下流程选择容器：

```mermaid
flowchart TD
  Start["新增一块内容"] --> Q1{"它是页面里的一个「章节」\n还是列表里的「单个实体项」?"}

  Q1 -->|"章节 (Section)\n如: 突破表 / 推荐角色 / 获取途径 / 概率总览"| Outer["标题放在容器外部\n使用 WikiSection (h2 .t-title-md)"]
  Outer --> Q2{"数据形态?"}
  Q2 -->|"多行×多列 结构化数值/属性对比"| T["裸 DataTable\n不再外包 Card"]
  Q2 -->|"多个可点击跳转的关联对象"| G["InteractiveCard 网格"]
  Q2 -->|"单一汇总信息 / 提示 / 标签集合"| C["L1 SectionCard (无重复标题)"]
  Q2 -->|"一组同类独立实体"| E["SectionCard 列表或网格\n(每卡自带 h3 .t-title-sm)"]
  Q2 -->|"纯只读明细行 (无复杂列对齐)"| L[".static-list / .static-row\n(无 hover 变色)"]

  Q1 -->|"单个实体项 (Entity Item)\n如: 某技能 / 某关卡 / 某配方 / 某剧情"| Inner["标题放在卡片内部\n使用 SectionCard (h3 .t-title-sm)"]
  Inner --> Q3{"卡片内包含子信息?"}
  Q3 -->|"字段/标签分组 (如掉落物 / 材料)"| FL["FieldGroup (.wiki-field-label)"]
  Q3 -->|"从属于该实体的数值表"| ST["DataTable embedded"]
  Q3 -->|"嵌套子项 (如突破符文 / 关卡 Buff)"| SC["L2 SectionCard sub"]
```

**4 条判定速记**：
1. 回答“**这一章讲什么**”→ 标题在**外**（`WikiSection`）。
2. 回答“**同类项中的第 N 个对象**”→ 标题在**内**（`SectionCard`）。
3. 章节级表格直接放 `WikiSection` 下，**不要**再套一层带标题的 Card；只有从属于单张实体卡的明细表才使用 `DataTable embedded`。
4. 包含多个子章节的系统参考区使用 `WikiSection level="major"` 平铺在页面画布上，**不要**用一个大卡片把所有子章节包起来。

---

## 5. 公共组件参考（L4，`src/components/wiki/`）

| 组件 | 职责 |
| :--- | :--- |
| `Breadcrumbs` | 统一面包屑导航（自动处理最后一项纯文本与分隔符） |
| `PageHeader` | 列表页 / Hub 页统一头部（内置 `Breadcrumbs`、模块图标、上眉标、`h1`、描述与可选 `trailing`） |
| `DetailHeader` | 详情页统一头部（内置 `Breadcrumbs`、主视觉、上眉标、微标、`h1`、可选 `subtitle` 与 `tabs`） |
| `WikiSection` / `FieldGroup` | 章节外置标题容器（`section` / `major`）；`FieldGroup` 用于卡片内字段分组标签 |
| `SectionCard` / `InteractiveCard` | L1 静态/实体卡片（支持 `sub` L2、`tone="subtle"`、`rarity`、`highlighted`、`flush`）；`InteractiveCard` 专用于可点击 `<Link>` |
| `KeyValueGrid` | 键值对网格（`rows` 适合 Infobox，`tiles` 适合档案/捕捉参数/家园基础属性，`columns: 2 \| 4`） |
| `DataTable` | 统一 `.table-wrap` + `.md-table`；卡片内使用时传 `embedded` 避免双层边框 |
| `ModuleHubGrid` | 模块聚合页 2 列入口卡片网格 |
| `SubPageNavChips` | 子路由导航 Chip 条（带 `.num` 计数） |
| `StatePanel` / `InlineEmpty` | 居中空状态/404 面板，以及区块/Tab 内无数据提示 |
| `EntryCard` | 列表页/搜索弹窗的交互条目行（配合 `.list-surface` 使用） |

---

## 6. 模块组织约定（L5）

- **列表与聚合**：`HomePage` 使用 Hero + 3 列 `InteractiveCard`；多子页模块（副本/道具/家园）使用 `ModuleHubGrid` + `SubPageNavChips`；系统参考（如 `KiboSystemReferencePanel`）使用 `WikiSection level="major"`。
- **详情概览（overview）**：封面（`.wiki-card-cover`）→ 主视觉/简介/`KeyValueGrid variant="rows"`（`WikiSection` 包裹）→ 获取途径（`GachaSourcesBlock` / `DropSourcesBlock`）→ 模块核心概览 → `RecommendedCharactersSection`。
- **技能与关卡**：大类用 `WikiSection`，单个技能/关卡用 `SectionCard`（`id` 锚点配合 `highlighted`），技能数值表用 `DataTable embedded`。
- **配方与采集明细**：锻造配方等复杂条目用 `SectionCard`；紧凑只读配方/采集/里程碑列表用 `.static-list` / `.static-row`。
- **概率/KPI 与长文**：KPI 数字用 `.t-headline-sm.num`；星灵阅读等长文用 `<article className="wiki-card">` + `.t-body-lg`。

---

## 7. 交互、多语言与可访问性细则

1. **导航与筛选控件分工**：
   - 详情页多视图切换 → `Tabs`（可滚动）
   - 同模块子路由切换 → `SubPageNavChips`（`<NavLink>`）
   - 数据筛选 / 品质与等级维度切换 → `Chips` (`variant="filter"`, `selection="single"`)
   - 2–3 项互斥展示切换（如立绘/异色形态） → `ButtonGroup` (`selection="single"`)
2. **禁止 `+N` 截断**：关联实体、标签、掉落、蛋池等集合一律通过 `flex-wrap: wrap` + 自适应网格完整展示。
3. **四语言防溢出**：不对标题、按钮、表头设置过窄固定宽度；`.filter-label` 与 `.row-between` 在窄屏下允许自然换行。
4. **Hover 诚实原则**：只有可点击的 `<a>` / `<button>` / `InteractiveCard` / `.list-row` 才提供 hover 态反馈；只读内容行使用 `.static-row` 且无 hover 变色。
5. **锚点跳转**：锚点卡片使用 `scroll-margin-top: 80px`（已内置于 `.wiki-card`）与 `highlighted` 高亮。
6. **语义化与可访问性**：每页唯一 `<h1>`，章节 `<h2>`，实体卡标题 `<h3>`；图标按钮与筛选组提供 `aria-label`，图片提供合理 `alt`。

---

## 8. 禁忌清单（Don'ts）

- ❌ 在章节级 `DataTable` 外再套一层带标题的 `SectionCard`
- ❌ 在 L2 `.wiki-subcard` 中嵌套 L1 `.wiki-card`
- ❌ 在同一页面渲染两套 `<Breadcrumbs />`
- ❌ 使用灰色小字 `<div>` 或非标题标签替代 `WikiSection` 的 `<h2>`
- ❌ 在业务 TSX 中写死 `#111`、`#18181b` 或 `13px` / `15px` / `18px` 等非标字号
- ❌ 给不可点击的纯展示行添加 hover 变色效果
- ❌ 将长列表人为切片折叠为 `+N` 徽章
