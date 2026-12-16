import { useMemo } from 'react'
import {
  firstAidCourse,
  isModuleOpenable,
  type CourseModule,
  type ModuleKind,
} from '../content/course/first-aid-course'
import { createLocalProgressStore } from '../progress/localStore'
import './course.css'

interface Props {
  onOpenModule: (module: CourseModule) => void
}

const kindLabel: Record<ModuleKind, string> = {
  informational: 'Ознайомчий',
  interactive: 'Тренажер',
  combined: 'Ознайомлення + практика',
}

function progressLabel(
  mod: CourseModule,
  awards: string[],
): { text: string; className: string } {
  if (!isModuleOpenable(mod)) {
    return { text: 'Незабаром', className: 'is-planned' }
  }
  const done =
    Boolean(mod.awardId) && awards.includes(mod.awardId!)
  if (done) {
    return {
      text: mod.kind === 'informational' ? 'Ознайомлено' : 'Пройдено',
      className: 'is-ready',
    }
  }
  return { text: 'Не розпочато', className: 'is-progress' }
}

export function CourseCatalog({ onOpenModule }: Props) {
  const awards = useMemo(() => createLocalProgressStore().load().awards, [])
  const blocks = ['I', 'II', 'III', 'IV', 'V'] as const

  return (
    <main className="course">
      <header className="course__header">
        <div>
          <div className="course__brand">ESOSH</div>
          <div className="course__tag">КУРС · ДОМЕДИЧНА ДОПОМОГА</div>
        </div>
      </header>

      <h1>{firstAidCourse.titleUk}</h1>
      <p className="course__lead">
        Курс поєднує короткі ознайомчі матеріали та практичні вправи. Порядок
        модулів — навчальний.
      </p>

      {blocks.map((block) => {
        const modules = firstAidCourse.modules.filter((m) => m.block === block)
        const title = modules[0]?.blockTitleUk ?? block
        return (
          <section key={block} className="course__block">
            <h2>
              <span className="course__block-id">Блок {block}</span>
              {title}
            </h2>
            <ol className="course__list">
              {modules.map((mod) => {
                const canOpen = isModuleOpenable(mod)
                const progress = progressLabel(mod, awards)
                return (
                  <li key={mod.id} className={`course__item ${progress.className}`}>
                    <div className="course__item-main">
                      <span className="course__num">
                        {String(mod.order).padStart(2, '0')}
                      </span>
                      <div>
                        <div className="course__title">{mod.titleUk}</div>
                        <div className="course__kind">
                          {mod.id === 'comprehensive-exam' ? 'Іспит' : kindLabel[mod.kind]}
                        </div>
                        <div className="course__note">{mod.summaryUk}</div>
                      </div>
                    </div>
                    <div className="course__item-actions">
                      <span className="course__status">{progress.text}</span>
                      <button
                        type="button"
                        className="course__open"
                        disabled={!canOpen}
                        onClick={() => onOpenModule(mod)}
                      >
                        {canOpen ? 'Відкрити' : 'Недоступно'}
                      </button>
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>
        )
      })}

      <p className="course__demo-note">
        Демонстраційний навчальний матеріал. Медичний зміст очікує експертної
        перевірки й не є офіційним допуском чи сертифікатом.
      </p>
    </main>
  )
}
