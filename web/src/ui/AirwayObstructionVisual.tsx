import { ChokingFigure } from '../mechanics/ChokingFigure'
import { t } from '../content/i18n'

/** Compact info comparison: partial vs full obstruction signs. */
export function AirwayObstructionVisual() {
  return (
    <figure className="info-airway" aria-label={t('m07.title')}>
      <ul className="info-airway__list">
        <li className="info-airway__card">
          <ChokingFigure state="partial" />
          <strong className="info-airway__name">{t('m07.sec.partial.title')}</strong>
          <p className="info-airway__points">{t('m07.info.partialPoints')}</p>
        </li>
        <li className="info-airway__card">
          <ChokingFigure state="full" />
          <strong className="info-airway__name">{t('m07.sec.full.title')}</strong>
          <p className="info-airway__points">{t('m07.info.fullPoints')}</p>
        </li>
      </ul>
    </figure>
  )
}
