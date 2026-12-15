import { resolveAssetSrc } from '../assets/characterKit'
import { t } from '../content/i18n'

const PARTS = [
  { id: 'strap', key: 'm05.parts.strap', style: { left: '8%', top: '62%' } },
  { id: 'buckle', key: 'm05.parts.buckle', style: { left: '2%', top: '28%' } },
  { id: 'windlass', key: 'm05.parts.windlass', style: { left: '58%', top: '18%' } },
  { id: 'clip', key: 'm05.parts.clip', style: { left: '42%', top: '48%' } },
  { id: 'time', key: 'm05.parts.time', style: { left: '68%', top: '72%' } },
] as const

/** Compact labeled tourniquet diagram for informational intro (M05). */
export function TourniquetPartsVisual() {
  return (
    <figure className="tq-parts" aria-label={t('m05.parts.aria')}>
      <div className="tq-parts__stage">
        <img
          className="tq-parts__img"
          src={resolveAssetSrc('tourniquet')}
          alt=""
          draggable={false}
        />
        {PARTS.map((p) => (
          <span key={p.id} className="tq-parts__tag" style={p.style}>
            {t(p.key)}
          </span>
        ))}
      </div>
      <figcaption className="tq-parts__caption">{t('m05.parts.caption')}</figcaption>
    </figure>
  )
}
