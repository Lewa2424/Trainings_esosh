import { resolveAssetSrc } from '../assets/characterKit'
import { t } from '../content/i18n'
import type { ChoiceSelectStep } from '../engine/types'
import { ChokingFigure } from './ChokingFigure'
import { TourniquetLimbStage } from './TourniquetLimbStage'
import { WoundCavityStage } from './WoundCavityStage'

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
  const kitItems =
    step.equipmentItems ??
    step.equipmentAssetIds?.map((assetId) => ({ assetId, labelKey: '' })) ??
    []

  return (
    <div className="choice-select">
      {step.contextLimbPhase ? (
        <div className="choice-select__scene choice-select__scene--limb">
          <TourniquetLimbStage phase={step.contextLimbPhase} />
        </div>
      ) : step.contextChokingState ? (
        <div
          className={
            step.contextChokingState === 'unconscious'
              ? 'choice-select__scene choice-select__scene--choking choice-select__scene--wide'
              : 'choice-select__scene choice-select__scene--choking'
          }
        >
          <ChokingFigure state={step.contextChokingState} />
        </div>
      ) : typeof step.contextPackFill === 'number' ? (
        <div className="choice-select__scene choice-select__scene--cavity">
          <WoundCavityStage
            fillLevel={step.contextPackFill}
            packingMaterial={step.contextPackMaterial ?? 'gauze'}
            bleedOutcome={
              step.contextPackBleedOutcome ??
              (step.contextPackBleeding ? 'ongoing' : 'stopped')
            }
            showBleed={
              (step.contextPackBleedOutcome ??
                (step.contextPackBleeding ? 'ongoing' : 'stopped')) !==
              'stopped'
            }
          />
        </div>
      ) : step.contextSceneAssetId ? (
        <div
          className={
            step.contextSceneAssetId === 'recovery-supine-reference'
              ? 'choice-select__scene choice-select__scene--wide'
              : 'choice-select__scene'
          }
        >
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
      {step.introMessageKey ? (
        <p className="choice-select__intro" role="note">
          {t(step.introMessageKey)}
        </p>
      ) : null}
      {step.contextMessageKey &&
      (trainMode || !step.examHideContextMessage) ? (
        <p className="choice-select__message" role="status">
          {t(step.contextMessageKey)}
        </p>
      ) : null}
      {kitItems.length ? (
        <div
          className="equip-kit"
          aria-label={t(step.equipmentLabelKey ?? 'm04.prep.kit')}
        >
          {step.equipmentLabelKey ? (
            <p className="equip-kit__title">{t(step.equipmentLabelKey)}</p>
          ) : null}
          <ul className="equip-kit__list">
            {kitItems.map((item) => {
              const label = item.labelKey ? t(item.labelKey) : ''
              return (
                <li key={item.assetId} className="equip-kit__card">
                  <span className="equip-kit__thumb">
                    <img
                      src={resolveAssetSrc(item.assetId)}
                      alt=""
                      draggable={false}
                    />
                  </span>
                  {label ? (
                    <span className="equip-kit__name">{label}</span>
                  ) : null}
                </li>
              )
            })}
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
