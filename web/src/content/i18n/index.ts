import { en } from './en'
import { uk, type UkKey } from './uk'

export type Locale = 'uk' | 'en'

export function t(key: string, locale: Locale = 'uk'): string {
  const k = key as UkKey
  if (locale === 'en' && en[k]) return en[k]!
  return uk[k] ?? key
}
