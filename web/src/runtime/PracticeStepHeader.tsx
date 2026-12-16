import type { ReactNode } from 'react'
import { t } from '../content/i18n'

interface Props {
  children: ReactNode
  trainMode: boolean
  onPrevious?: () => void
  previousLabel?: string
}

export function PracticeStepHeader({ children, trainMode, onPrevious, previousLabel }: Props) {
  const title = <div className="scene-panel__head">{children}</div>
  if (!trainMode || !onPrevious) return title

  return (
    <div className="practice-step-header">
      {title}
      <button type="button" className="btn practice-step-back" onClick={onPrevious}>
        <span aria-hidden="true">← </span>
        {previousLabel ?? t('action.previousStep')}
      </button>
    </div>
  )
}
