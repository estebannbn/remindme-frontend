import type { TFunction } from 'i18next'

const DATE_LOCALE_BY_LANGUAGE: Record<string, string> = {
  es: 'es-AR',
  en: 'en-US',
}

export function formatCollectionDateTime(
  isoDate: string,
  language: string | undefined,
  t: TFunction,
): string {
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) {
    return isoDate
  }

  const baseLang = (language ?? 'es').split('-')[0]
  const locale = DATE_LOCALE_BY_LANGUAGE[baseLang] ?? 'es-AR'
  const date = new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(parsed)
  const time = new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(parsed)

  return t('collections.scheduledAtFormat', { date, time })
}
