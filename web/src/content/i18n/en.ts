import type { UkKey } from './uk'

/** English pack reserved architecturally; UI MVP uses uk. */
export const en: Partial<Record<UkKey, string>> = {
  'app.brand': 'ESOSH / LAB',
  'mode.train': 'Training',
  'mode.exam': 'Assessment',
  'action.start': 'Start',
  'cpr.title': 'Chest compressions',
}
