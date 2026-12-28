# 蓝色星原 Wiki 内容结构说明文档

本文档基于 `AzurPromiliaWiki.github.io` 当前源码与生成数据整理，系统梳理 Wiki 的**导航结构**、**页面结构**与**内容结构**，便于产品规划、内容维护与后续模块扩展。

> **定位说明**：本站为只读多语言粉丝向资料 Wiki（支持 `zh` 简体中文、`zh-tw` 繁体中文、`ja` 日语、`en` 英语），所有页面路由均以 `/:locale/` 为前缀。根路径 `/` 会自动根据浏览器语言与本地偏好重定向至对应语言首页。

---

## 一、全局布局与导航结构

### 1.1 全局壳层（`WikiLayout`）

所有 `/:locale/*` 页面共用统一的 App Shell：

| 区域 | 组件 | 功能说明 |
| --- | --- | --- |
| **顶部栏** | `Header` | 品牌 Logo / 返回首页、移动端菜单按钮、全局搜索入口（支持 `Ctrl+K` / `⌘+K`）、语言切换（`LanguageSwitcher`）、深浅色主题切换（`ThemeToggle`） |
| **左侧导航栏** | `Sidebar` | 桌面端可折叠侧边栏；移动端切换为模态抽屉（`NavigationDrawer`），高亮当前激活路由 |
| **提示横幅** | `WikiLayout` | 仅在 `en` 英语模式下显示客户端解包/机翻提示横幅 |
| **主内容区** | `Outlet` | 承载具体页面内容（首页、列表页、Hub 页、详情页等） |
| **页脚** | `footer` | 非官方粉丝 Wiki 声明与素材版权归属说明 |
| **全局搜索弹窗** | `SearchModal` | 实时检索 `WIKI_MODULES` 收录条目（按名称与摘要匹配），支持按模块 Chip 筛选，最多展示前 60 条结果，点击直达对应详情页 |

> **注意**：全局搜索弹窗当前检索范围覆盖 `WIKI_MODULES`（角色、奇波、奇波蛋、灵子、武器与装备、道具与材料、副本与委托、观测卡池、家园资料、活动一览）；`shop`、`explore`、`enemies` 暂不在 `WIKI_MODULES` 内。

### 1.2 侧边栏导航树

侧边栏主导航包含「首页」与 11 个一级资料模块（`eggs` 归入奇波图鉴子项；`gacha` 归入活动一览内部 Tab，不单独占侧边栏项）：

```text
/:locale/
├── 首页 (home)
│
├── 角色图鉴 (characters)
├── 奇波图鉴 (kibo)
│   ├── 奇波蛋图鉴 (kibo/eggs)
│   └── 奇波系统参考表 (kibo/system)
├── 灵子图鉴 (soulessences)
├── 武器与装备 (equipment)
│   └── 装备词条 (equipment/perks)
├── 道具与材料 (items)
│   ├── 货币与票券 (items/currencies)
│   ├── 养成与突破 (items/growth)
│   ├── 奇波相关 (items/kibo)
│   ├── 料理与食材 (items/food)
│   ├── 家园与素材 (items/homestead)
│   ├── 外观与装扮 (items/cosmetics)
│   └── 礼盒与杂项 (items/gifts-misc)
├── 副本与委托 (dungeons)
│   ├── 基础材料 (dungeons/basic-materials)
│   ├── 首领挑战 (dungeons/boss-challenges)
│   ├── 装备获取 (dungeons/equipment-domains)
│   ├── 灾厄残影 (dungeons/weekly-bosses)
│   ├── 主线委托 (dungeons/commissions)
│   ├── 危机讨伐 (dungeons/crisis)
│   ├── 圜影挑战 (dungeons/abyss)
│   ├── 入门训练 (dungeons/training)
│   └── 活动关卡 (dungeons/events)
├── 家园资料 (homestead)
│   ├── 生产建筑 (homestead/production)
│   ├── 家园采集 (homestead/home-gathering)
│   ├── 野外采集 (homestead/world-gathering)
│   └── 家园商店 (homestead/shop)
├── 活动一览 (events)
│   ├── 永久活动 (events/permanent)
│   ├── 当前版本活动 (events/1001)          # current 重定向至此
│   └── 历史版本活动 (events/archive)
├── 商店 / 商城 (shop)
│   ├── 商城与礼包 (shop/mall)
│   └── 兑换商店 (shop/exchange)
├── 世界探索 (explore)
│   ├── 新芽山谷 (explore/100)
│   │   ├── 倚风林地 (explore/100-100001)
│   │   ├── 雾叶密林 (explore/100-100002)
│   │   ├── 缘岩山地 (explore/100-100003)
│   │   ├── 狼嚎平原 (explore/100-100004)
│   │   └── 迹影崖谷 (explore/100-100005)
│   ├── 弗利斯城邦 (explore/101)
│   │   ├── 丰饶谷地 (explore/101-101001)
│   │   ├── 融冬湖 (explore/101-101002)
│   │   ├── 迷迹森林 (explore/101-101003)
│   │   └── 终战之痕 (explore/101-101004)
│   ├── 夏露露村 (explore/200)
│   └── 家园 (explore/701)
└── 敌人图鉴 (enemies)
```

> **说明**：`gacha`（观测卡池）仍拥有独立路由 `/:locale/gacha` 与 `/:locale/gacha/:slug(/:tab)`，并展示在首页卡片中，但已从侧边栏隐藏，日常主要通过「活动一览 → 永久活动 / 当前版本活动 → 观测卡池 Tab」访问。`/:locale/shop/battle-pass` 会自动重定向至 `/:locale/events/1001?tab=battle-pass`。

### 1.3 完整路由表

| 路由模式 | 对应页面组件 | 说明 |
| --- | --- | --- |
| `/` | `RootRedirect` | 重定向至 `/:locale/` |
| `/:locale` | `HomePage` | Wiki 首页 |
| `/:locale/characters` | `ModuleListPage` | 角色列表 |
| `/:locale/characters/:slug(/:tab)` | `ModuleDetailPage` | 角色详情 |
| `/:locale/kibo` | `ModuleListPage` | 奇波列表（支持双视图切换） |
| `/:locale/kibo/:slug(/:tab)` | `ModuleDetailPage` | 奇波详情 |
| `/:locale/kibo/eggs` | `ModuleListPage` | 奇波蛋列表 |
| `/:locale/kibo/eggs/:slug(/:tab)` | `ModuleDetailPage` | 奇波蛋详情 |
| `/:locale/kibo/system` | `KiboSystemPage` | 奇波系统参考表 |
| `/:locale/soulessences` | `ModuleListPage` | 灵子列表 |
| `/:locale/soulessences/:slug(/:tab)` | `ModuleDetailPage` | 灵子详情 |
| `/:locale/equipment` | `ModuleListPage` | 武器与装备列表 |
| `/:locale/equipment/:slug(/:tab)` | `ModuleDetailPage` | 武器与装备详情 |
| `/:locale/equipment/perks` | `EquipmentPerksPage` | 装备词条总览 |
| `/:locale/equipment/perks/:perkId` | `EquipmentPerkDetailPage` | 单个词条详情及关联装备 |
| `/:locale/items` | `ItemsHubPage` | 道具分类导航页 |
| `/:locale/items/:subPage` | `ModuleListPage` | 道具子分类列表（7 个子页） |
| `/:locale/items/:slug(/:tab)` | `ModuleDetailPage` | 道具详情 |
| `/:locale/dungeons` | `DungeonsHubPage` | 副本分类导航页 |
| `/:locale/dungeons/:subPage` | `ModuleListPage` | 副本子分类列表（9 个子页） |
| `/:locale/dungeons/:slug(/:tab)` | `ModuleDetailPage` | 副本详情 |
| `/:locale/gacha` | `ModuleListPage` | 观测卡池列表 |
| `/:locale/gacha/:slug(/:tab)` | `ModuleDetailPage` | 观测卡池详情 |
| `/:locale/homestead` | `HomesteadHubPage` | 家园分类导航页 |
| `/:locale/homestead/production` | `ModuleListPage` | 生产建筑列表 |
| `/:locale/homestead/home-gathering` | `ModuleListPage` | 家园采集列表 |
| `/:locale/homestead/world-gathering` | `ModuleListPage` | 野外采集列表 |
| `/:locale/homestead/shop` | `HomesteadShopPage` | 家园商店（商店组 `20000` / `20001` / `20002`） |
| `/:locale/homestead/:slug(/:tab)` | `ModuleDetailPage` | 家园建筑/采集点详情 |
| `/:locale/events` | `EventsHubPage` | 活动分类导航页 |
| `/:locale/events/permanent` | `EventsListPage` | 永久活动（含活动一览 / 观测卡池 Tab） |
| `/:locale/events/1001` | `EventsListPage` | 当前版本活动（含活动一览 / 观测卡池 / 星光商店 / 战令游记 Tab） |
| `/:locale/events/current` | `CurrentEventsRedirect` | 重定向至 `../1001` |
| `/:locale/events/archive(/:version)` | `EventsArchivePage` | 历史版本活动归档 |
| `/:locale/events/:slug` | `EventDetailPage` | 活动详情 |
| `/:locale/shop` | `ShopHubPage` | 商店分类导航页 |
| `/:locale/shop/mall` | `ShopCatalogPage` | 商城与礼包 |
| `/:locale/shop/exchange` | `ShopCatalogPage` | 兑换商店 |
| `/:locale/shop/battle-pass` | `Navigate` | 重定向至 `../events/1001?tab=battle-pass` |
| `/:locale/explore` | `ExploreHubPage` | 世界探索地图总览页 |
| `/:locale/explore/:areaSlug(/:tab)` | `ExploreAreaPage` | 探索区域详情（支持子 Tab 与 POI 路由） |
| `/:locale/enemies` | `EnemiesListPage` | 敌人列表 |
| `/:locale/enemies/:slug` | `EnemyDetailPage` | 敌人详情 |
| `/:locale/*` | `NotFoundPage` | 404 页面 |

---

## 二、页面结构模式

Wiki 抽象出 6 类标准页面模板，保证全站视觉与交互一致性：

1. **首页（`HomePage`）**
   - 顶部 Hero 区域：主标题、简介、主 CTA（检索资料库 / 浏览图鉴目录）。
   - 3 列模块入口网格（`grid-3`）：展示 `WIKI_MODULE_METAS` 中除 `eggs` 外的 12 个模块卡片（图标、分类标签、标题、简介、收录状态）。

2. **分类 Hub 页（`*HubPage`）**
   - 适用于 `items`、`dungeons`、`homestead`、`events`、`shop`、`explore`。
   - 结构：`PageHeader`（面包屑、模块图标、标题、简介）+ `ModuleHubGrid`（带计数徽章的子页面入口卡片）或按大地图分组的探索区域卡片网格。

3. **通用列表页（`ModuleListPage` / `EnemiesListPage`）**
   - 结构：`PageHeader` → 子页面切换 Chips（`SubPageNavChips`，若有子页）→ 多维筛选栏（`FilterBar`）→ 卡片网格或对比表格。
   - 特殊视图：`kibo` 列表页支持在「**奇波信息**」卡片视图与「**获取渠道**」表格视图（`KiboAcquisitionTable`）间切换。

4. **通用详情页（`DetailPageShell`）**
   - 适用于 `characters`、`kibo`、`eggs`、`soulessences`、`equipment`、`items`、`dungeons`、`gacha`、`homestead`。
   - 结构：`DetailHeader`（面包屑、头像/立绘、标题、副标题）→ **基础信息栏（Infobox）** → **路由驱动的 Tab 切换区**（`/:slug/:tab`），各模块根据实际数据动态生成 Tab。

5. **专用专题页**
   - `KiboSystemPage`：奇波通用机制与数值参考表。
   - `EquipmentPerksPage` / `EquipmentPerkDetailPage`：装备词条总览与单条详情。
   - `EventsListPage`：按 `?tab=` 聚合展示活动、卡池、星光商店与战令游记。
   - `EventDetailPage`：活动独立详情页（概览、任务、签到、关卡、养成考核、试用、提交、商店等）。
   - `ShopCatalogPage` / `HomesteadShopPage`：按商店组分页展示商品、价格、限购与刷新周期。
   - `ExploreAreaPage`：按区域聚合基础资料、下辖子区域、探索目标、交互点位（POI）与区域商店。
   - `EnemyDetailPage`：敌人基础参数、技能列表、图鉴描述与大世界刷新位置。

6. **异常与空状态页**
   - `NotFoundPage`（404）、`StatePanel`（加载失败/条目未找到）、`EmptyContentState`（数据尚未录入提示）。

### 各列表页筛选维度汇总

| 模块 | 支持的筛选维度 |
| --- | --- |
| 角色图鉴 | 属性、职业、稀有度 |
| 奇波图鉴 | 属性、成长阶段、家园工种 |
| 奇波蛋图鉴 | 属性、稀有度 |
| 灵子图鉴 | 稀有度、职业（含全职业通用） |
| 武器与装备 | 部位、稀有度 |
| 道具与材料 | 分类（子页内细分）、稀有度 |
| 副本与委托 | 分类（多分类子页或全集时显示） |
| 观测卡池 | 分类（弦定 / 羁点 / 新手 / 角色常驻 / 灵子常驻） |
| 家园资料 | 建筑分类、家园工种 |
| 敌人图鉴 | 搜索（名称/ID）、敌人类型（Boss / 强敌 / 普通） |

---

## 三、内容结构与详情页组织

### 3.1 数据规模概览（`src/data/generated/`）

| 数据模块 | 文件 | 当前条目 / 规模 | 对应模块 |
| --- | --- | --- | --- |
| 角色 | `characters.json` | 24 条 | 角色图鉴 |
| 角色星赐符文 | `character-talent-runes.json` | 76 项 | 角色图鉴（引用） |
| 奇波 | `kibo.json` | 216 条 | 奇波图鉴 |
| 奇波蛋 | `eggs.json` | 94 条 | 奇波蛋图鉴 |
| 奇波技能 | `kibo-skills.json` | 713 项 | 奇波图鉴（引用） |
| 奇波因子 | `kibo-dnas.json` | 164 项 | 奇波图鉴（引用） |
| 奇波源脉节点 | `kibo-starsoul-nodes.json` | 126 项 | 奇波图鉴（引用） |
| 奇波图鉴研究等级 | `kibo-research-levels.json` | 331 项 | 奇波图鉴（引用） |
| 奇波对决技能/标签/基础属性 | `kibo-duel-*.json` | 332 / 14 / 18 项 | 奇波图鉴（引用） |
| 奇波家园技能/牧场产出 | `kibo-homestead-talents.json` / `kibo-farm-products.json` | 34 / 58 项 | 奇波 / 家园（引用） |
| 奇波系统参考表 | `kibo-system.json` | 9 类参考表 | 奇波系统参考表 |
| 灵子 | `soulessences.json` | 80 条 | 灵子图鉴 |
| 武器与装备 | `equipment.json` | 147 条 | 武器与装备 |
| 装备套装 | `equipment-sets.json` | 10 套 | 武器与装备（引用） |
| 装备系统/词条/锻造 | `equipment-system.json` | 7 类参考表 | 装备 / 词条 / 家园 |
| 道具与材料 | `items.json` | 1,124 条 | 道具与材料 |
| 副本与委托 | `dungeons.json` | 76 条 | 副本与委托 |
| 观测卡池 | `gacha.json` | 7 条 | 观测卡池 |
| 家园建筑与采集点 | `homestead.json` | 63 条 | 家园资料 |
| 活动 | `events.json` | 23 条 | 活动一览 |
| 商店 / 商城 | `shop.json` | 8 个顶层分组 | 商店 / 家园 / 探索 / 活动 |
| 世界探索地图 | `explore-maps.json` + `explore-map-{100,101,200,701}.json` | 4 张地图 | 世界探索 |
| 敌人 | `enemies.json` | 390 条 | 敌人图鉴 |
| 属性字典 | `attrs.json` | 33 项 | 全局属性引用 |

### 3.2 各模块详情页 Infobox 与 Tab 结构

| 模块 | Infobox 核心字段 | 详情页 Tab 结构（按数据动态显示） |
| --- | --- | --- |
| **角色图鉴** (`characters`) | 数据 ID、稀有度、属性、职业定位、武器类型、所属阵营、星携技、性别、种族、生日、专属奇波 | `skills` 战斗技能、`resonance` 定弦、`ascension` 突破（含星赐临阶与等级上限突破）、`builds` 配装与搭配（推荐装备/灵子/奇波）、`profile-bond` 档案与牵绊（简介、喜好礼物、牵绊等级、故事、剧情、语音）、`outfits` 装扮与立绘 |
| **奇波图鉴** (`kibo`) | 图鉴编号、属性、成长阶段、阶别、种族、特质、家园工种、可捕获/可突变、体型、推荐潜能、成长基础属性、异色/星彩名、对决定位、战斗标签、移动方式、特性标记 | `skills` 战斗技能（含奇波对决）、`dna-starsoul` 因子与源脉、`codex` 图鉴研究（等级/任务/汇报奖励）、`evolution` 进化与获取、`homestead` 家园劳作、`appearance` 外观与图鉴（皮肤、异色/像素/卡面素材） |
| **奇波蛋图鉴** (`eggs`) | 稀有度、属性、孵化时间、饱食度积分、转化返还 | `hatch` 孵化详情（品质权重、可孵化奇波列表） |
| **武器与装备** (`equipment`) | 稀有度、品阶、部位、属性、所属套装、最大强化等级 | `progression` 强化与升阶（主属性、词条、套装效果、强化/升阶消耗）、`sources` 获取来源（副本掉落 + 家园锻造配方） |
| **道具与材料** (`items`) | 稀有度、分类、细分类型、背包分类、使用方式、数据来源、品级、堆叠/持有上限、快捷栏 | `sources` 获取途径、`usages` 用途、`lore` 档案（礼盒内容、星赐效果与合成等） |
| **灵子图鉴** (`soulessences`) | 稀有度、生效职业、最大等级、获取途径、经验价值、分解返还、图鉴收录 | `skill` 技能成长、`stats` 属性曲线、`reading` 背景阅读物 |
| **副本与委托** (`dungeons`) | 副本类型、所属分组、推荐属性、等级范围、消耗体力、轮换时间、关卡数量 | `stages` 关卡与掉落（常规/惊喜关卡、敌人构成、星级条件、首通/通关/额外掉落） |
| **观测卡池** (`gacha`) | 卡池分类、消耗道具、抽数上限、仅十连/折扣、首次免费规则 | `pool` 卡池内容（UP 角色/灵子、保底与概率分布）、`rewards` 自选/阶段奖励 |
| **家园资料** (`homestead`) | 建筑分类、所在区域/采集点类型、强化目标建筑、基础/进阶阶位、队列上限、工种、适配体型、建造经验、配方数/产出数 | `recipes` 生产配方（含家园锻造配方）、`mechanics` 锻造机制、`drops` 采集产出、`workers` 适配奇波 |
| **活动一览** (`events`) | 活动 ID、分类、类型、排序、时间限制 ID、积分上限 | 独立结构：活动概览、核心奖励预览、任务与奖励、累计签到、活动关卡、养成考核参数/阶段/剧本/结局/活动商店、角色试用、材料提交、奇波侦查、福利指引、关联星光商店与战令 |
| **敌人图鉴** (`enemies`) | 敌人 ID、类型、属性、血条类型、击破值、单位/属性表 ID、移动类型、关联奇波、刷新总数 | 独立结构：基础信息、图鉴描述、技能列表、大世界刷新位置 |
| **世界探索** (`explore`) | 区域概览（允许骑乘、时间流逝、重生时间、BGM/环境音、世界难度、探索/供奉奖励） | 顶部动态 Tab：`info` 区域资料、`regions` 区域、`objectives` 探索目标、`pois` 探索点位（下挂按类型切换的 Chip）、`stores` 商店 |

### 3.3 子页面分类体系

- **道具与材料（7 类）**：货币与票券（`currencies`）、养成与突破（`growth`）、奇波相关（`kibo`）、料理与食材（`food`）、家园与素材（`homestead`）、外观与装扮（`cosmetics`）、礼盒与杂项（`gifts-misc`）。
- **副本与委托（9 类）**：基础材料（`basic-materials`）、首领挑战（`boss-challenges`）、装备获取（`equipment-domains`）、灾厄残影（`weekly-bosses`）、主线委托（`commissions`）、危机讨伐（`crisis`）、圜影挑战（`abyss`）、入门训练（`training`）、活动关卡（`events`）。
- **家园资料（3 类 + 商店）**：生产建筑（`production`：加工/料理/装备/孵化）、家园采集（`home-gathering`）、野外采集（`world-gathering`）、家园商店（`shop`）。
- **活动一览（3 类）**：永久活动（`permanent`）、当前版本活动（`1001`，整合星光商店与战令游记）、历史版本活动（`archive`）。
- **商店 / 商城（2 类 + 关联分散）**：商城与礼包（`mall`）、兑换商店（`exchange`）；家园商店独立挂载在 `homestead/shop`，大世界城镇/云游商店挂载在对应探索区域（狼嚎平原 `100-100004`、丰饶谷地 `101-101001`、夏露露村 `200`）的「商店」Tab 中，星光商店与战令游记挂载在当前版本活动页中。
- **奇波系统参考表（`kibo/system`）**：亲密度与继承、因子共鸣（基因链）、升级经验曲线（Lv.1–100）、评级分段（F–SSS）、潜能培养消耗、奇波蛋体型倍率、星结卡捕获系数、星彩配色参数、角色羁绊赠送奇波。

### 3.4 跨模块关联机制

Wiki 通过 `src/components/wiki/EntityLink.tsx` 与 `src/components/wiki/detail/reverseIndexes.ts` 建立了双向跳转网络：

- 角色 ↔ 专属奇波、推荐装备、推荐灵子、推荐奇波、羁绊赠送奇波。
- 奇波 ↔ 进化前后阶、关联奇波蛋、家园工种/建筑、栖息地图区域、牧场产出道具。
- 装备 ↔ 所属套装成员、装备词条详情页（`/equipment/perks/:perkId`）、掉落副本、家园锻造配方。
- 道具 ↔ 掉落副本、家园制作/采集来源、礼盒内容、星赐合成材料、使用用途。
- 敌人 ↔ 关联奇波、大世界探索刷新区域。
- 活动 ↔ 关联星光商店、关联战令游记。

---

## 四、国际化与数据分层

- **支持语言**：`zh`（简体中文，Schema 基准）、`zh-tw`（繁体中文）、`ja`（日本語）、`en`（English）。
- **界面文案**：统一维护在 `src/i18n/messages/{zh,zh-tw,ja,en}.ts`。
- **内容数据**：
  - `src/data/generated/`：由提取工具生成的标准化 JSON 数据。
  - `src/data/hydrate.ts`：启动时将字典表（`attrs`、技能、因子、源脉、套装、天赋等）水合注入主条目。
  - `src/data/schemas/`：对应各数据文件的 JSON Schema 定义。
  - `src/data/*Sections.ts`：维护副本、道具、家园、商店、活动、探索的子页面与导航分组配置。
  - `src/data/modulesMeta.ts` & `src/data/index.ts`：模块注册表，驱动路由、侧边栏、首页卡片与全局搜索。
