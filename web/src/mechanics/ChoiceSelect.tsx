import { resolveAssetSrc } from '../assets/characterKit'
import { t } from '../content/i18n'
import type { ChoiceSelectStep } from '../engine/types'

interface Props {
  step: ChoiceSelectStep
  trainMode: boolean
  disabled?: boolean
  onSelect: (optionId: string, ok: boolean) => void
  selectedId?: string | null
}

export function ChoiceSelect({
  step,
  trainMode,
  disabled,
  onSelect,
  selectedId,
}: Props) {
  return (
    <div className="choice-select">
      {step.contextSceneAssetId ? (
        <div className="choice-select__scene">
          <img
            src={resolveAssetSrc(step.contextSceneAssetId)}
            alt=""
            draggable={false}
          />
        </div>
      ) : null}
      {step.frameAssetId ? (
        <div className="choice-select__frame">
          <img
            src={resolveAssetSrc(step.frameAssetId)}
            alt=""
            draggable={false}
          />
        </div>
      ) : null}
      {step.contextMessageKey ? (
        <p className="choice-select__message" role="status">
          {t(step.contextMessageKey)}
        </p>
      ) : null}
      {step.equipmentAssetIds?.length ? (
        <div className="choice-select__kit" aria-label={t(step.equipmentLabelKey ?? 'm04.prep.kit')}>
          {step.equipmentLabelKey ? (
            <p className="choice-select__kit-label">{t(step.equipmentLabelKey)}</p>
          ) : null}
          <ul className="choice-select__kit-list">
            {step.equipmentAssetIds.map((id) => (
              <li key={id} className="choice-select__kit-item">
                <img src={resolveAssetSrc(id)} alt="" draggable={false} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <div
        className="choice-select__list"
        role="listbox"
        aria-label={t(step.titleKey)}
      >
        {step.options.map((opt) => {
          const selected = selectedId === opt.id
          const isCorrect = opt.id === step.correctOptionId
          const showMark = trainMode && selected
          const label = t(opt.labelKey)
          return (
            <button
              key={opt.id}
              type="button"
              role="option"
              aria-selected={selected}
              className={[
                'choice-select__option',
                selected ? 'is-selected' : '',
                showMark && isCorrect ? 'is-ok' : '',
                showMark && !isCorrect ? 'is-bad' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              disabled={disabled}
              onClick={() => onSelect(opt.id, isCorrect)}
            >
              <span className="choice-select__label">{label}</span>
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
