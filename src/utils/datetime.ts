import { intervalToDuration } from 'date-fns'

import { i18next } from '@/utils/i18n'

export const transformDuration = (durationMs: number): string => {
  const duration = intervalToDuration({ start: 0, end: durationMs })
  const seconds = duration.seconds ? i18next.t('datetime.second', { count: duration.seconds }) : ''
  const minutes = duration.minutes
    ? i18next.t(seconds.length ? 'datetime.minute-and' : 'datetime.minute', { count: duration.minutes })
    : ''

  let hourTranslationKey = 'datetime.hour'
  if (minutes.length) {
    hourTranslationKey = seconds.length ? 'datetime.hour-comma' : 'datetime.hour-and'
  } else if (seconds.length) hourTranslationKey = 'datetime.hour-and'

  const hours = duration.hours ? i18next.t(hourTranslationKey, { count: duration.hours }) : ''

  return `${hours} ${minutes} ${seconds}`.trim()
}
