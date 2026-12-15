import { resolveAssetSrc } from '../assets/characterKit'
import { t } from '../content/i18n'

export type ChokingState =
  | 'partial'
  | 'full'
  | 'bent'
  | 'recovered'
  | 'unconscious'

interface Props {
  state: ChokingState
  captionKey?: string
  className?: string
}

/**
 * ESOSH character photos for airway obstruction states.
 * Partial uses bent-forward interim until a matched frontal cough pose exists (backlog).
 */
const STATE_ASSET: Record<ChokingState, string> = {
  partial: 'choking-bent-forward',
  full: 'm07-choking-standing',
  bent: 'choking-bent-forward',
  recovered: 'm07-standing-recovered',
  unconscious: 'recovery-supine-reference',
}

export function ChokingFigure({ state, captionKey, className }: Props) {
  const assetId = STATE_ASSET[state]
  const wide = state === 'unconscious'

  return (
    <div
      className={[
        'choking-figure',
        `choking-figure--${state}`,
        wide ? 'choking-figure--wide' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="choking-figure__frame">
        <img
          className="choking-figure__img"
          src={resolveAssetSrc(assetId)}
          alt=""
          draggable={false}
        />
      </div>
      {captionKey ? (
        <p className="choking-figure__caption">{t(captionKey)}</p>
      ) : null}
    </div>
  )
}
