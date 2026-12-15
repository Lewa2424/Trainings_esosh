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

/** Compact educational silhouette — not a photorealistic substitute. */
export function ChokingFigure({ state, captionKey, className }: Props) {
  return (
    <div className={['choking-figure', `choking-figure--${state}`, className].filter(Boolean).join(' ')}>
      <svg
        className="choking-figure__svg"
        viewBox="0 0 120 160"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden
      >
        {state === 'unconscious' ? (
          <>
            <rect className="choking-figure__floor" x="8" y="118" width="104" height="10" rx="3" />
            <ellipse className="choking-figure__body" cx="60" cy="100" rx="42" ry="14" />
            <circle className="choking-figure__head" cx="22" cy="100" r="12" />
          </>
        ) : (
          <>
            <ellipse
              className="choking-figure__body"
              cx="60"
              cy={state === 'bent' ? 88 : 95}
              rx="22"
              ry="36"
              transform={state === 'bent' ? 'rotate(28 60 88)' : undefined}
            />
            <circle
              className="choking-figure__head"
              cx={state === 'bent' ? 78 : 60}
              cy={state === 'bent' ? 48 : 42}
              r="14"
            />
            {state === 'partial' || state === 'full' ? (
              <>
                <path
                  className="choking-figure__arm"
                  d="M48 78 Q28 70 34 58"
                  fill="none"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <path
                  className="choking-figure__arm"
                  d="M72 78 Q92 70 86 58"
                  fill="none"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <circle className="choking-figure__hand" cx="36" cy="54" r="5" />
                <circle className="choking-figure__hand" cx="84" cy="54" r="5" />
              </>
            ) : null}
            {state === 'partial' ? (
              <path
                className="choking-figure__cough"
                d="M92 40 Q104 34 110 42"
                fill="none"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            ) : null}
            {state === 'full' ? (
              <text className="choking-figure__x" x="96" y="46" textAnchor="middle">
                ×
              </text>
            ) : null}
            {state === 'recovered' ? (
              <path
                className="choking-figure__ok"
                d="M88 48 L94 54 L106 38"
                fill="none"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}
            {state === 'bent' ? (
              <path
                className="choking-figure__support"
                d="M40 100 Q28 92 24 78"
                fill="none"
                strokeWidth="5"
                strokeLinecap="round"
              />
            ) : null}
          </>
        )}
      </svg>
      {captionKey ? (
        <p className="choking-figure__caption">{t(captionKey)}</p>
      ) : null}
    </div>
  )
}
