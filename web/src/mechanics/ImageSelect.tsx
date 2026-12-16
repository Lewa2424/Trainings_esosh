import { resolveAssetSrc } from '../assets/characterKit'
import { t } from '../content/i18n'
import type { ImageSelectStep } from '../engine/types'

interface Props {
  step: ImageSelectStep
  trainMode: boolean
  disabled?: boolean
  onSelect: (optionId: string, ok: boolean) => void
  selectedId?: string | null
}

export function ImageSelect({
  step,
  trainMode,
  disabled,
  onSelect,
  selectedId,
}: Props) {
  return (
    <div className="image-select-wrap">
      {step.contextSceneAssetId ? (
        <div className="image-select-wrap__scene">
          <img
            src={resolveAssetSrc(step.contextSceneAssetId)}
            alt=""
            draggable={false}
          />
        </div>
      ) : null}
      <div
        className={[
          'image-select',
          step.id === 'hand-position' ? 'image-select--portrait' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        role="listbox"
        aria-label={t(step.titleKey)}
      >
        {step.options.map((opt) => {
          const selected = selectedId === opt.id
          const correctIds = step.correctOptionIds?.length
            ? step.correctOptionIds
            : [step.correctOptionId]
          const isCorrect = correctIds.includes(opt.id)
          const showMark = trainMode && selected
          const label = opt.labelKey ? t(opt.labelKey) : `Варіант ${opt.id}`
          return (
            <button
              key={opt.id}
              type="button"
              role="option"
              aria-selected={selected}
              aria-label={label}
              className={[
                'image-select__option',
                selected ? 'is-selected' : '',
                showMark && isCorrect ? 'is-ok' : '',
                showMark && !isCorrect ? 'is-bad' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              disabled={disabled}
              onClick={() => onSelect(opt.id, isCorrect)}
            >
              <img src={resolveAssetSrc(opt.assetId)} alt="" draggable={false} />
              <span className="image-select__label">{label}</span>
              {showMark && !isCorrect && opt.wrongExplainKey ? (
                <span className="choice-select__why">{t(opt.wrongExplainKey)}</span>
              ) : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}
