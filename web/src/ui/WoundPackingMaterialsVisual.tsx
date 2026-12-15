import { resolveAssetSrc } from '../assets/characterKit'
import { t } from '../content/i18n'

/** Compact info illustration: hemostatic (schematic) + gauze on light cards. */
export function WoundPackingMaterialsVisual() {
  return (
    <figure className="info-materials" aria-label={t('m06.sec.materials.title')}>
      <ul className="info-materials__list">
        <li className="info-materials__card">
          <span className="info-materials__thumb">
            <img
              src={resolveAssetSrc('hemostatic-pack')}
              alt=""
              draggable={false}
            />
          </span>
          <span className="info-materials__name">{t('m06.equip.hemo')}</span>
        </li>
        <li className="info-materials__card">
          <span className="info-materials__thumb">
            <img src={resolveAssetSrc('gauze-roll')} alt="" draggable={false} />
          </span>
          <span className="info-materials__name">{t('m06.equip.gauze')}</span>
        </li>
      </ul>
      <figcaption className="info-materials__cap">
        {t('m06.info.materialsCap')}
      </figcaption>
    </figure>
  )
}
