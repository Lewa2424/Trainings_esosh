export type ModuleStatus =
  | 'ready'
  | 'in-progress'
  | 'blocked-assets'
  | 'planned'
  | 'skipped-implemented'

/** Course-level teaching format (mirrors scenario.kind) */
export type ModuleKind = 'informational' | 'interactive' | 'combined'

export interface CourseModule {
  order: number
  id: string
  block: 'I' | 'II' | 'III' | 'IV' | 'V'
  blockTitleUk: string
  titleUk: string
  kind: ModuleKind
  status: ModuleStatus
  scenarioId?: string
  awardId?: string
  /** Short learner-facing summary — what the user will learn */
  summaryUk: string
}

/** Educational sequence for course «Домедична допомога» — not a real-incident algorithm. */
export const firstAidCourse = {
  id: 'first-aid',
  version: '0.3.0',
  titleUk: 'Домедична допомога',
  localeDefault: 'uk' as const,
  modules: [
    {
      order: 1,
      id: 'scene-assessment',
      block: 'I',
      blockTitleUk: 'Первинна оцінка',
      titleUk: 'Оцінка місця події',
      kind: 'informational',
      status: 'ready',
      scenarioId: 'scene-assessment',
      awardId: 'ack-scene-assessment',
      summaryUk:
        'Дізнаєтесь, чому спочатку оцінюють місце події та як дбати про власну безпеку.',
    },
    {
      order: 2,
      id: 'primary-survey',
      block: 'I',
      blockTitleUk: 'Первинна оцінка',
      titleUk: 'Первинний огляд постраждалого',
      kind: 'combined',
      status: 'ready',
      scenarioId: 'primary-survey',
      awardId: 'badge-primary-survey',
      summaryUk:
        'Навчитесь перевіряти реакцію, дихальні шляхи й дихання та вирішувати, що робити далі.',
    },
    {
      order: 3,
      id: 'emergency-call',
      block: 'I',
      blockTitleUk: 'Первинна оцінка',
      titleUk: 'Виклик екстреної допомоги',
      kind: 'informational',
      status: 'ready',
      scenarioId: 'emergency-call',
      awardId: 'ack-emergency-call',
      summaryUk:
        'Дізнаєтесь, що важливо повідомити диспетчеру та як тримати зв’язок під час виклику.',
    },
    {
      order: 4,
      id: 'external-bleeding',
      block: 'II',
      blockTitleUk: 'Критичні кровотечі',
      titleUk: 'Зупинка зовнішньої кровотечі',
      kind: 'combined',
      status: 'ready',
      scenarioId: 'external-bleeding',
      awardId: 'badge-external-bleeding',
      summaryUk:
        'Коротке ознайомлення, потім практика: джерело кровотечі, прямий тиск, пов’язка та оцінка результату.',
    },
    {
      order: 5,
      id: 'tourniquet',
      block: 'II',
      blockTitleUk: 'Критичні кровотечі',
      titleUk: 'Накладання турнікета',
      kind: 'combined',
      status: 'ready',
      scenarioId: 'tourniquet',
      awardId: 'badge-tourniquet',
      summaryUk:
        'Коротке ознайомлення, потім практика: місце накладання, затягування, фіксація та час.',
    },
    {
      order: 6,
      id: 'wound-packing',
      block: 'II',
      blockTitleUk: 'Критичні кровотечі',
      titleUk: 'Тампонування рани',
      kind: 'combined',
      status: 'ready',
      scenarioId: 'wound-packing',
      awardId: 'badge-wound-packing',
      summaryUk:
        'Коротке ознайомлення, потім практика: показання, матеріал, тампонування та прямий тиск.',
    },
    {
      order: 7,
      id: 'airway-obstruction',
      block: 'III',
      blockTitleUk: 'Дихання та реанімація',
      titleUk: 'Стороннє тіло в дихальних шляхах',
      kind: 'combined',
      status: 'ready',
      scenarioId: 'airway-obstruction',
      awardId: 'badge-airway-obstruction',
      summaryUk:
        'Коротке ознайомлення, потім практика: часткова/повна обструкція, поштовхи по спині та абдомінальні поштовхи.',
    },
    {
      order: 8,
      id: 'cpr-compressions',
      block: 'III',
      blockTitleUk: 'Дихання та реанімація',
      titleUk: 'Компресії грудної клітки',
      kind: 'combined',
      status: 'in-progress',
      scenarioId: 'cpr-compressions',
      awardId: 'badge-cpr-rhythm',
      summaryUk:
        'Коротке ознайомлення, потім практика: положення рук, зона компресій і навчальний ритм 100–120/хв.',
    },
    {
      order: 9,
      id: 'rescue-breaths-cpr-cycle',
      block: 'III',
      blockTitleUk: 'Дихання та реанімація',
      titleUk: 'Штучні вдихи та цикл СЛР',
      kind: 'combined',
      status: 'in-progress',
      scenarioId: 'rescue-breaths-cpr-cycle',
      awardId: 'badge-cpr-cycle',
      summaryUk:
        'Коротке ознайомлення, підготовка шляхів/маски, умовні вдихи та цикл 30:2 або безперервні компресії.',
    },
    {
      order: 10,
      id: 'aed',
      block: 'III',
      blockTitleUk: 'Дихання та реанімація',
      titleUk: 'Автоматичний зовнішній дефібрилятор (АЗД / AED)',
      kind: 'combined',
      status: 'in-progress',
      scenarioId: 'aed',
      awardId: 'badge-aed',
      summaryUk:
        'Потренуєтесь увімкнути АЗД, розмістити електроди та дотримуватись безпеки аналізу й розряду.',
    },
    {
      order: 11,
      id: 'recovery-position',
      block: 'III',
      blockTitleUk: 'Дихання та реанімація',
      titleUk: 'Стабільне бокове положення',
      kind: 'combined',
      status: 'ready',
      scenarioId: 'recovery-position',
      awardId: 'badge-recovery-position',
      summaryUk:
        'Коротке ознайомлення, потім практика: показання, послідовність укладання, спостереження та реакція на зупинку дихання.',
    },
    {
      order: 12,
      id: 'spinal-injury',
      block: 'IV',
      blockTitleUk: 'Травми та особливі стани',
      titleUk: 'Підозра на травму хребта',
      kind: 'informational',
      status: 'ready',
      scenarioId: 'spinal-injury',
      awardId: 'ack-spinal-injury',
      summaryUk:
        'Дізнаєтесь, коли підозрювати травму хребта і як обмежити зайві рухи.',
    },
    {
      order: 13,
      id: 'fractures-immobilization',
      block: 'IV',
      blockTitleUk: 'Травми та особливі стани',
      titleUk: 'Переломи та іммобілізація',
      kind: 'combined',
      status: 'ready',
      scenarioId: 'fractures-immobilization',
      awardId: 'badge-fractures',
      summaryUk:
        'Коротке ознайомлення, потім два випадки: закритий перелом передпліччя й відкритий перелом гомілки — кровотеча, пульс, шина, фіксація.',
    },
    {
      order: 14,
      id: 'burns',
      block: 'IV',
      blockTitleUk: 'Травми та особливі стани',
      titleUk: 'Опіки',
      kind: 'informational',
      status: 'ready',
      scenarioId: 'burns',
      awardId: 'ack-burns',
      summaryUk:
        'Види й ступені термічних опіків, алгоритм охолодження та пов’язки, заборони й ознаки небезпеки.',
    },
    {
      order: 15,
      id: 'electrical-injury',
      block: 'IV',
      blockTitleUk: 'Травми та особливі стани',
      titleUk: 'Ураження електричним струмом',
      kind: 'combined',
      status: 'in-progress',
      scenarioId: 'electrical-injury',
      awardId: 'badge-electrical-injury',
      summaryUk:
        'Як уберегти себе й допомогти людині біля пошкодженого обладнання, поруч з обірваним проводом і після удару блискавки.',
    },
    {
      order: 16,
      id: 'comprehensive-exam',
      block: 'V',
      blockTitleUk: 'Підсумковий контроль',
      titleUk: 'Підсумковий іспит',
      kind: 'interactive',
      status: 'in-progress',
      scenarioId: 'comprehensive-exam',
      awardId: 'badge-first-aid-course',
      summaryUk:
        '30 запитань за модулями 01–15. Іспит складено за 24 правильних відповідей із 30. Результат не є свідоцтвом про кваліфікацію.',
    },
  ] satisfies CourseModule[],
}

export function getModuleByOrder(order: number): CourseModule | undefined {
  return firstAidCourse.modules.find((m) => m.order === order)
}

export function getModuleById(id: string): CourseModule | undefined {
  return firstAidCourse.modules.find((m) => m.id === id)
}

export function isModuleOpenable(mod: CourseModule): boolean {
  return (
    Boolean(mod.scenarioId) &&
    (mod.status === 'ready' ||
      mod.status === 'in-progress' ||
      mod.status === 'skipped-implemented')
  )
}

export function getNextOpenableModule(
  current: CourseModule,
): CourseModule | undefined {
  return firstAidCourse.modules
    .filter((m) => m.order > current.order && isModuleOpenable(m))
    .sort((a, b) => a.order - b.order)[0]
}
