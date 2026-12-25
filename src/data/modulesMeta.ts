import type { WikiModuleKey, WikiNavGroup } from '@/types/wiki'

export interface WikiModuleMeta {
  key: WikiModuleKey
  group: Exclude<WikiNavGroup, 'overview'>
  path: string
  supportsDetail: boolean
}

export const WIKI_MODULE_METAS: readonly WikiModuleMeta[] = [
  { key: 'characters', group: 'database', path: 'characters', supportsDetail: true },
  { key: 'kibo', group: 'database', path: 'kibo', supportsDetail: true },
  { key: 'eggs', group: 'database', path: 'kibo/eggs', supportsDetail: true },
  { key: 'soulessences', group: 'database', path: 'soulessences', supportsDetail: true },
  { key: 'equipment', group: 'database', path: 'equipment', supportsDetail: true },
  { key: 'items', group: 'database', path: 'items', supportsDetail: true },
  { key: 'dungeons', group: 'database', path: 'dungeons', supportsDetail: true },
  { key: 'gacha', group: 'database', path: 'gacha', supportsDetail: true },
  { key: 'homestead', group: 'database', path: 'homestead', supportsDetail: true },
  { key: 'events', group: 'database', path: 'events', supportsDetail: true },
  { key: 'shop', group: 'database', path: 'shop', supportsDetail: false },
  { key: 'explore', group: 'database', path: 'explore', supportsDetail: false },
  { key: 'enemies', group: 'database', path: 'enemies', supportsDetail: true },
] as const

export function getModulePath(key: WikiModuleKey): string {
  return WIKI_MODULE_METAS.find((m) => m.key === key)?.path ?? key
}
