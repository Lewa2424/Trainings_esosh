import { resolveAssetSrc } from '../assets/characterKit'
import { t } from '../content/i18n'

/** Info comparison: partial vs full obstruction — ESOSH character photos + sign text. */
export function AirwayObstructionVisual() {
  return (
    <figure className="info-airway" aria-label={t('m07.title')}>
      <ul className="info-airway__list">
        <li className="info-airway__card">
          <div className="info-airway__thumb">
            <img
              src={resolveAssetSrc('choking-bent-forward')}
              alt=""
              draggable={false}
            />
          </div>
          <strong className="info-airway__name">{t('m07.sec.partial.title')}</strong>
          <p className="info-airway__points">{t('m07.info.partialPoints')}</p>
        </li>
        <li className="info-airway__card">
          <div className="info-airway__thumb">
            <img
              src={resolveAssetSrc('m07-choking-standing')}
              alt=""
              draggable={false}
            />
          </div>
          <strong className="info-airway__name">{t('m07.sec.full.title')}</strong>
          <p className="info-airway__points">{t('m07.info.fullPoints')}</p>
        </li>
      </ul>
    </figure>
  )
}
