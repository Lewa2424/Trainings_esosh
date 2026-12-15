import { useMemo, useState } from 'react'
import type { TimeMarkStep } from '../engine/types'
import { t } from '../content/i18n'
import { TourniquetLimbStage } from './TourniquetLimbStage'

interface Props {
  step: TimeMarkStep
  trainMode: boolean
  disabled?: boolean
  eventTimeMs: number
  onComplete: (ok: boolean, marked: string) => void
}

function formatHm(ms: number) {
  const d = new Date(ms)
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}

function normalizeInput(raw: string) {
  const cleaned = raw.replace(/[^\d]/g, '').slice(0, 4)
  if (cleaned.length <= 2) return cleaned
  return `${cleaned.slice(0, 2)}:${cleaned.slice(2)}`
}

function isValidHm(value: string) {
  const m = /^(\d{2}):(\d{2})$/.exec(value)
  if (!m) return false
  const h = Number(m[1])
  const min = Number(m[2])
  return h >= 0 && h <= 23 && min >= 0 && min <= 59
}

/** Enter application time shown on the training clock (ГГ:ХХ). */
export function TimeMark({
  step,
  trainMode,
  disabled,
  eventTimeMs,
  onComplete,
}: Props) {
  const correct = useMemo(() => formatHm(eventTimeMs), [eventTimeMs])
  const [value, setValue] = useState('')
  const [marked, setMarked] = useState(false)
  const [wrong, setWrong] = useState(false)

  function submit() {
    if (disabled || marked) return
    const typed = value.trim()
    if (!isValidHm(typed)) {
      setWrong(true)
      return
    }
    const ok = typed === correct
    if (ok) {
      setMarked(true)
      setWrong(false)
      return
    }
    setWrong(true)
    if (!trainMode || !step.allowRetryInTrain) {
      onComplete(false, typed)
    }
  }

  function continueOk() {
    onComplete(true, correct)
  }

  return (
    <div className="time-mark">
      <TourniquetLimbStage phase="secured" showBleed={false} bleedOpacity={0.04} />
      <div className="time-mark__panel">
        <div className="time-mark__clock" aria-hidden>
          <span className="time-mark__clock-face">{correct}</span>
          <span className="time-mark__clock-label">
            {t(step.clockHintKey ?? 'm05.time.clock')}
          </span>
        </div>
        <p className="time-mark__prompt">{t(step.instructionKey)}</p>
        <label className="time-mark__field">
          <span className="time-mark__field-label">{t('m05.time.inputLabel')}</span>
          <input
            className={[
              'time-mark__input',
              wrong ? 'is-bad' : '',
              marked ? 'is-ok' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            inputMode="numeric"
            autoComplete="off"
            placeholder="ГГ:ХХ"
            maxLength={5}
            value={value}
            disabled={disabled || marked}
            aria-invalid={wrong}
            onChange={(e) => {
              setValue(normalizeInput(e.target.value))
              setWrong(false)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submit()
            }}
          />
        </label>
        {!marked ? (
          <button
            type="button"
            className="btn btn--primary"
            disabled={disabled || value.length < 4}
            onClick={submit}
          >
            {t('m05.time.submit')}
          </button>
        ) : null}
        {wrong && !marked ? (
          <p className="time-mark__wrong" role="status">
            {t(trainMode ? 'm05.time.wrongTrain' : 'm05.time.wrongExam')}
          </p>
        ) : null}
        {marked ? (
          <div className="op-result" role="status">
            <div className="time-mark__badge">
              <strong>{t(step.successMarkKey ?? 'm05.time.marked')}</strong>
              <span className="time-mark__badge-value">
                {t('m05.time.badgePrefix')} {correct}
              </span>
            </div>
            <button type="button" className="btn btn--primary" onClick={continueOk}>
              {t('action.next')}
            </button>
          </div>
        ) : null}
        {!trainMode ? (
          <p className="time-mark__exam-note">{t('m05.time.examNote')}</p>
        ) : null}
      </div>
    </div>
  )
}
