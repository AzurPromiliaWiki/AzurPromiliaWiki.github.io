import type { useI18n } from '@/contexts/I18nContext'
import { formatMessage } from '@/i18n'
import type { KiboEntry } from '@/types/wiki'

export interface KiboSectionProps {
  entry: KiboEntry
}

export function formatDuration(seconds: number, t: ReturnType<typeof useI18n>['t']): string {
  if (seconds >= 3600 && seconds % 3600 === 0) {
    return formatMessage(t.detail.kiboHoursUnit, { value: seconds / 3600 })
  }
  if (seconds >= 60) {
    return formatMessage(t.detail.kiboMinutesUnit, { value: Number((seconds / 60).toFixed(1)) })
  }
  return formatMessage(t.detail.secondsUnit, { value: seconds })
}
