import {
  firstAidCourse,
  type CourseModule,
  type ModuleKind,
  type ModuleStatus,
} from '../content/course/first-aid-course'
import './course.css'

interface Props {
  onOpenModule: (module: CourseModule) => void
}

const statusLabel: Record<ModuleStatus, string> = {
  ready: 'Готово',
  'in-progress': 'В роботі',
  'blocked-assets': 'Немає ассетів',
  planned: 'Заплановано',
  'skipped-implemented': 'Готово',
}

const kindLabel: Record<ModuleKind, string> = {
  informational: 'Ознайомчий',
  interactive: 'Тренажер',
  combined: 'Ознайомлення + практика',
}

const openableStatuses: readonly ModuleStatus[] = [
  'ready',
  'in-progress',
  'skipped-implemented',
]

function statusClass(status: ModuleStatus): string {
  switch (status) {
    case 'ready':
    case 'skipped-implemented':
      return 'is-ready'
    case 'blocked-assets':
      return 'is-blocked'
    case 'in-progress':
      return 'is-progress'
    default:
      return 'is-planned'
  }
}

export function CourseCatalog({ onOpenModule }: Props) {
  const blocks = ['I', 'II', 'III', 'IV', 'V'] as const

  return (
    <main className="course">
      <header className="course__header">
        <div>
          <div className="course__brand">ESOSH / LAB</div>
          <div className="course__tag">КУРС · ДОМЕДИЧНА ДОПОМОГА</div>
        </div>
      </header>

      <h1>{firstAidCourse.titleUk}</h1>
      <p className="course__lead">
        Курс поєднує ознайомчі матеріали та практичні тренажери. Інтерактивність
        застосовується лише там, де вона має навчальну цінність. Порядок модулів
        — освітній, не універсальний алгоритм реальної події. Зміст до експертної
        перевірки — демонстраційний.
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
                const canOpen =
                  Boolean(mod.scenarioId) && openableStatuses.includes(mod.status)
                return (
                  <li key={mod.id} className={`course__item ${statusClass(mod.status)}`}>
                    <div className="course__item-main">
                      <span className="course__num">
                        {String(mod.order).padStart(2, '0')}
                      </span>
                      <div>
                        <div className="course__title">{mod.titleUk}</div>
                        <div className="course__kind">{kindLabel[mod.kind]}</div>
                        {mod.notesUk ? (
                          <div className="course__note">{mod.notesUk}</div>
                        ) : null}
                      </div>
                    </div>
                    <div className="course__item-actions">
                      <span className="course__status">{statusLabel[mod.status]}</span>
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
    </main>
  )
}
