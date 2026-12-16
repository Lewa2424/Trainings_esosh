import { useCallback, useState } from 'react'
import {
  firstAidCourse,
  getModuleById,
  getNextOpenableModule,
  isModuleOpenable,
  type CourseModule,
} from './content/course/first-aid-course'
import { getScenario } from './content/scenarios/registry'
import { ModuleRunner } from './runtime/ModuleRunner'
import { CourseCatalog } from './ui/CourseCatalog'

type View = { name: 'catalog' } | { name: 'module'; module: CourseModule }

function App() {
  const [view, setView] = useState<View>({ name: 'catalog' })

  const openModule = useCallback((module: CourseModule) => {
    const current = getModuleById(module.id) ?? module
    if (isModuleOpenable(current)) {
      setView({ name: 'module', module: current })
    }
  }, [])

  const goCatalog = useCallback(() => setView({ name: 'catalog' }), [])

  const goNext = useCallback(() => {
    if (view.name !== 'module') return
    const next = getNextOpenableModule(view.module)
    if (next) openModule(next)
    else goCatalog()
  }, [view, openModule, goCatalog])

  if (view.name === 'module' && view.module.scenarioId) {
    const scenario = getScenario(view.module.scenarioId)
    if (scenario) {
      const order = String(view.module.order).padStart(2, '0')
      const next = getNextOpenableModule(view.module)
      return (
        <ModuleRunner
          key={view.module.id}
          scenario={scenario}
          courseId={firstAidCourse.id}
          moduleId={view.module.id}
          moduleLabel={`${order} · ${view.module.titleUk}`}
          onBack={goCatalog}
          onContinueCourse={next ? goNext : undefined}
          hasNextModule={Boolean(next)}
          onOpenModule={(moduleId) => {
            const related = getModuleById(moduleId)
            if (related) openModule(related)
          }}
        />
      )
    }
  }

  return <CourseCatalog onOpenModule={openModule} />
}

export default App
