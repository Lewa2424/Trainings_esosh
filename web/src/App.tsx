import { useState } from 'react'
import {
  firstAidCourse,
  getModuleById,
  type CourseModule,
} from './content/course/first-aid-course'
import { getScenario } from './content/scenarios/registry'
import { ScenarioRunner } from './runtime/ScenarioRunner'
import { CourseCatalog } from './ui/CourseCatalog'

type View = { name: 'catalog' } | { name: 'module'; module: CourseModule }

function App() {
  const [view, setView] = useState<View>({ name: 'catalog' })

  if (view.name === 'module' && view.module.scenarioId) {
    const scenario = getScenario(view.module.scenarioId)
    if (scenario) {
      const order = String(view.module.order).padStart(2, '0')
      return (
        <ScenarioRunner
          scenario={scenario}
          courseId={firstAidCourse.id}
          moduleId={view.module.id}
          moduleLabel={`${order} · ${view.module.titleUk}`}
          onBack={() => setView({ name: 'catalog' })}
        />
      )
    }
  }

  return (
    <CourseCatalog
      onOpenModule={(module) => {
        const current = getModuleById(module.id) ?? module
        const openable = ['ready', 'in-progress', 'skipped-implemented'] as const
        if (
          current.scenarioId &&
          (openable as readonly string[]).includes(current.status)
        ) {
          setView({ name: 'module', module: current })
        }
      }}
    />
  )
}

export default App
