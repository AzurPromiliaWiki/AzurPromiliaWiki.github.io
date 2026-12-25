import type { LocalizedText } from '@/i18n'

export interface ExploreNavChild {
  slug: string
  label: LocalizedText
}

export interface ExploreNavGroup {
  slug: string
  label: LocalizedText
  children?: readonly ExploreNavChild[]
}

export const EXPLORE_NAV_GROUPS: readonly ExploreNavGroup[] = [
  {
    slug: '100',
    label: { zh: '新芽山谷', 'zh-tw': '新芽山谷', ja: '芽吹の谷', en: '[AI]Newbud Valley' },
    children: [
      {
        slug: '100-100001',
        label: { zh: '倚风林地', 'zh-tw': '倚風林地', ja: '風導の森', en: '[AI]Windrest Woods' },
      },
      {
        slug: '100-100002',
        label: { zh: '雾叶密林', 'zh-tw': '霧葉密林', ja: '霧隠れの森', en: '[AI]Mistleaf Thicket' },
      },
      {
        slug: '100-100003',
        label: { zh: '缘岩山地', 'zh-tw': '緣岩山地', ja: '鷹の連峰', en: '[AI]Fatecrag Highlands' },
      },
      {
        slug: '100-100004',
        label: { zh: '狼嚎平原', 'zh-tw': '狼嚎平原', ja: '遠吠え平原', en: '[AI]Wolfhowl Plains' },
      },
      {
        slug: '100-100005',
        label: { zh: '迹影崖谷', 'zh-tw': '跡影崖谷', ja: '影蝕の崖', en: '[AI]Traceshadow Cliffs' },
      },
    ],
  },
  {
    slug: '101',
    label: {
      zh: '弗利斯城邦',
      'zh-tw': '弗利斯城邦',
      ja: '都市国家フリス',
      en: '[AI]City-State of Felis',
    },
    children: [
      {
        slug: '101-101001',
        label: { zh: '丰饶谷地', 'zh-tw': '豐饒谷地', ja: 'ハーベストバレー', en: '[AI]Bounty Vale' },
      },
      {
        slug: '101-101002',
        label: { zh: '融冬湖', 'zh-tw': '融冬湖', ja: 'メルトレイク', en: '[AI]Thawmere Lake' },
      },
      {
        slug: '101-101003',
        label: { zh: '迷迹森林', 'zh-tw': '迷跡森林', ja: '迷跡の森', en: '[AI]Losttrace Forest' },
      },
      {
        slug: '101-101004',
        label: {
          zh: '终战之痕',
          'zh-tw': '終戰之痕',
          ja: '戦禍の痕',
          en: '[AI]Scars of the Final War',
        },
      },
    ],
  },
  {
    slug: '200',
    label: {
      zh: '夏露露村',
      'zh-tw': '夏露露村',
      ja: 'シャルル村',
      en: '[AI]Charlulu Village',
    },
  },
  {
    slug: '701',
    label: { zh: '家园', 'zh-tw': '家園', ja: '農園', en: '[AI]Home' },
  },
] as const

export const EXPLORE_NAV_ITEMS: readonly ExploreNavChild[] = EXPLORE_NAV_GROUPS.flatMap((group) => [
  { slug: group.slug, label: group.label },
  ...(group.children ?? []),
])
