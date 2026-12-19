export const zh = {
  site: {
    name: '蓝色星原 Wiki',
    subtitle: '旅谣资料档案库',
    badge: '只读预览框架',
    footerNotice: '本站为非官方粉丝向资料 Wiki 框架，仅供浏览与查阅。',
    footerRights: '游戏相关素材与版权归原作者及发行方所有。',
  },
  nav: {
    groups: {
      overview: '总览',
      database: '图鉴与资料',
      world: '世界与系统',
    },
    home: '首页',
    characters: '角色图鉴',
    kibo: '奇波图鉴',
    equipment: '武器与装备',
    items: '道具与材料',
    world: '世界观与区域',
    mechanics: '系统与机制',
    updates: '版本与公告',
    collapseSidebar: '收起侧边栏',
    expandSidebar: '展开侧边栏',
    openMenu: '打开导航菜单',
    closeMenu: '关闭导航菜单',
  },
  header: {
    searchPlaceholder: '搜索词条、图鉴、系统...',
    searchShortcut: 'Ctrl K',
    languageLabel: '切换语言',
    themeToDark: '切换至深色模式',
    themeToLight: '切换至浅色模式',
  },
  home: {
    eyebrow: 'AZUR PROMILIA · MULTILINGUAL WIKI',
    title: '蓝色星原：旅谣 Wiki',
    description:
      '支持中文、日文、英文的只读游戏资料库框架。当前处于结构搭建阶段，各图鉴与专题模块已预留完整入口与数据接口。',
    searchCta: '检索资料库',
    browseCta: '浏览图鉴目录',
    sectionsTitle: '资料模块导航',
    sectionsSubtitle: '按游戏内容分类组织的只读资料入口',
    architectureTitle: '框架能力概览',
    features: {
      multilingual: {
        title: '三语切换架构',
        description: '支持中 / 日 / 英独立路由与界面本地化，词条数据结构原生支持多语言字段回退。',
      },
      readOnly: {
        title: '纯粹只读浏览',
        description: '面向查阅体验优化，无冗余账号与编辑表单，专注清晰的信息层级与快速检索。',
      },
      modular: {
        title: '模块化扩展结构',
        description: '已内置筛选栏、视图切换、详情页骨架与空状态规范，后续可直接注入正式内容数据。',
      },
    },
    entryCountLabel: '条目数',
    statusReady: '框架就绪',
  },
  modules: {
    characters: {
      title: '角色图鉴',
      description: '展示可操控角色的基础档案、属性倾向、技能机制与养成资料。',
      category: '数据库 / 角色',
    },
    kibo: {
      title: '奇波图鉴',
      description: '收录各类奇波的生态习性、属性特征、技能与家园协助能力。',
      category: '数据库 / 奇波',
    },
    equipment: {
      title: '武器与装备',
      description: '汇总武器、防具与饰品的数值成长、词条效果及获取途径。',
      category: '数据库 / 装备',
    },
    items: {
      title: '道具与材料',
      description: '整理消耗品、养成素材、采集物与特殊任务物品的用途与来源。',
      category: '数据库 / 道具',
    },
    world: {
      title: '世界观与区域',
      description: '记录星原大陆的历史背景、阵营势力、地理区域与探索地标。',
      category: '百科 / 世界观',
    },
    mechanics: {
      title: '系统与机制',
      description: '拆解战斗体系、属性克制、家园建设与各类玩法规则说明。',
      category: '百科 / 系统',
    },
    updates: {
      title: '版本与公告',
      description: '归档游戏版本更新记录、测试情报与重要活动时间线。',
      category: '动态 / 版本',
    },
  },
  filters: {
    searchInSection: '在当前分类中筛选...',
    filterAll: '全部',
    filterPlaceholder: '筛选条件（待接入数据）',
    sortPlaceholder: '排序方式',
    viewGrid: '卡片视图',
    viewList: '列表视图',
    totalItems: '共 {count} 条记录',
  },
  empty: {
    title: '内容尚未录入',
    description: '当前仅完成页面框架与数据结构搭建，后续录入正式游戏资料后将在此处展示。',
    schemaHint: '数据接口位置',
    backHome: '返回首页',
  },
  detail: {
    overviewTab: '概览',
    statsTab: '属性与数值',
    loreTab: '背景档案',
    infoboxTitle: '基础信息栏',
    infoboxEmpty: '此处用于展示条目立绘、稀有度、标签与核心参数。',
    notFoundTitle: '未找到对应条目',
    notFoundDescription: '该条目尚未在当前资料库中录入，或链接地址无效。',
    backToList: '返回列表',
  },
  search: {
    title: '全局检索',
    placeholder: '输入关键词搜索角色、奇波、装备或系统...',
    allCategories: '全部模块',
    emptyPrompt: '当前资料库尚未导入实际内容，搜索索引框架已就绪。',
    noResults: '未找到匹配的结果',
    escHint: 'ESC 关闭',
  },
  notFound: {
    code: '404',
    title: '页面不存在',
    description: '你访问的 Wiki 路径不存在或已被移动。',
    backHome: '返回首页',
  },
} as const

type DeepStringify<T> = {
  [K in keyof T]: T[K] extends string ? string : DeepStringify<T[K]>
}

export type TranslationSchema = DeepStringify<typeof zh>
