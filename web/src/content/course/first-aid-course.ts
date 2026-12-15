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
  notesUk?: string
}

/** Educational sequence for course «Домедична допомога» — not a real-incident algorithm. */
export const firstAidCourse = {
  id: 'first-aid',
  version: '0.1.0',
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
      notesUk:
        'Informational: сцена ДТП + текст. Без оцінки/hotspot. hazard-detect збережено в бібліотеці.',
    },
    {
      order: 2,
      id: 'primary-survey',
      block: 'I',
      blockTitleUk: 'Первинна оцінка',
      titleUk: 'Первинний огляд постраждалого',
      kind: 'combined',
      status: 'planned',
      scenarioId: 'primary-survey',
      awardId: 'badge-primary-survey',
      notesUk:
        'Реакція → дихальні шляхи → дихання → виклик. Hotspot-координати draft; без ортогонального top-down.',
    },
    {
      order: 3,
      id: 'emergency-call',
      block: 'I',
      blockTitleUk: 'Первинна оцінка',
      titleUk: 'Виклик екстреної допомоги',
      kind: 'informational',
      status: 'planned',
      scenarioId: 'emergency-call',
      awardId: 'badge-emergency-call',
      notesUk:
        'Телефон + choice-select діалог (місце / факти / лінія). Номери служб — draft.',
    },
    {
      order: 4,
      id: 'external-bleeding',
      block: 'II',
      blockTitleUk: 'Критичні кровотечі',
      titleUk: 'Зупинка зовнішньої кровотечі',
      kind: 'interactive',
      status: 'planned',
      scenarioId: 'external-bleeding',
      awardId: 'badge-external-bleeding',
      notesUk:
        'Розпізнавання → тиск → пов’язка → hotspot зони. Ref-кадри ран — draft.',
    },
    {
      order: 5,
      id: 'tourniquet',
      block: 'II',
      blockTitleUk: 'Критичні кровотечі',
      titleUk: 'Накладання турнікета',
      kind: 'interactive',
      status: 'planned',
      scenarioId: 'tourniquet',
      awardId: 'badge-tourniquet',
      notesUk:
        'Показання → пристрій → hotspot зони → вороток (ref). Стани пряжки incomplete.',
    },
    {
      order: 6,
      id: 'wound-packing',
      block: 'II',
      blockTitleUk: 'Критичні кровотечі',
      titleUk: 'Тампонування рани',
      kind: 'interactive',
      status: 'planned',
      scenarioId: 'wound-packing',
      awardId: 'badge-wound-packing',
      notesUk: 'Показання → марля → заповнення → тиск. Packing — reference draft.',
    },
    {
      order: 7,
      id: 'airway-obstruction',
      block: 'III',
      blockTitleUk: 'Дихання та реанімація',
      titleUk: 'Стороннє тіло в дихальних шляхах',
      kind: 'combined',
      status: 'planned',
      scenarioId: 'airway-obstruction',
      awardId: 'badge-airway-obstruction',
      notesUk: 'Розпізнавання → кашель → удари → поштовхи. Draft sequence.',
    },
    {
      order: 8,
      id: 'cpr-compressions',
      block: 'III',
      blockTitleUk: 'Дихання та реанімація',
      titleUk: 'Компресії грудної клітки',
      kind: 'interactive',
      status: 'in-progress',
      scenarioId: 'cpr-compressions',
      awardId: 'badge-cpr-rhythm',
      notesUk: 'Реалізовано раніше; закріплено як №8 без переробки.',
    },
    {
      order: 9,
      id: 'rescue-breaths-cpr-cycle',
      block: 'III',
      blockTitleUk: 'Дихання та реанімація',
      titleUk: 'Штучні вдихи та цикл СЛР',
      kind: 'interactive',
      status: 'planned',
      scenarioId: 'rescue-breaths-cpr-cycle',
      awardId: 'badge-cpr-cycle',
      notesUk: 'Шляхи → маска → герметичність → 30:2. Маска draft.',
    },
    {
      order: 10,
      id: 'aed',
      block: 'III',
      blockTitleUk: 'Дихання та реанімація',
      titleUk: 'Автоматичний зовнішній дефібрилятор (AED)',
      kind: 'interactive',
      status: 'planned',
      scenarioId: 'aed',
      awardId: 'badge-aed',
      notesUk: 'Увімкнення → електрод → hotspot зон → безпека розряду.',
    },
    {
      order: 11,
      id: 'recovery-position',
      block: 'III',
      blockTitleUk: 'Дихання та реанімація',
      titleUk: 'Стабільне бокове положення',
      kind: 'interactive',
      status: 'planned',
      scenarioId: 'recovery-position',
      awardId: 'badge-recovery-position',
      notesUk: 'Показання → рука → коліно → бокове. Кадри ≠ повний алгоритм.',
    },
    {
      order: 12,
      id: 'spinal-injury',
      block: 'IV',
      blockTitleUk: 'Травми та особливі стани',
      titleUk: 'Підозра на травму хребта',
      kind: 'informational',
      status: 'planned',
      scenarioId: 'spinal-injury',
      awardId: 'badge-spinal-injury',
      notesUk: 'Механізм → нерухомість → покривало → без DIY-коміра.',
    },
    {
      order: 13,
      id: 'fractures-immobilization',
      block: 'IV',
      blockTitleUk: 'Травми та особливі стани',
      titleUk: 'Переломи та іммобілізація',
      kind: 'interactive',
      status: 'planned',
      scenarioId: 'fractures-immobilization',
      awardId: 'badge-fractures',
      notesUk: 'Травма → шина → косинка → принцип іммобілізації.',
    },
    {
      order: 14,
      id: 'burns',
      block: 'IV',
      blockTitleUk: 'Травми та особливі стани',
      titleUk: 'Опіки',
      kind: 'informational',
      status: 'planned',
      scenarioId: 'burns',
      awardId: 'badge-burns',
      notesUk: 'Охолодження → пов’язка → не проколювати пухирі.',
    },
    {
      order: 15,
      id: 'electrical-injury',
      block: 'IV',
      blockTitleUk: 'Травми та особливі стани',
      titleUk: 'Ураження електричним струмом',
      kind: 'combined',
      status: 'planned',
      scenarioId: 'electrical-injury',
      awardId: 'badge-electrical-injury',
      notesUk: 'Hazard-detect → ізолятор → не торкатися → виклик.',
    },
    {
      order: 16,
      id: 'comprehensive-exam',
      block: 'V',
      blockTitleUk: 'Підсумковий контроль',
      titleUk: 'Комплексний ситуаційний іспит',
      kind: 'interactive',
      status: 'planned',
      scenarioId: 'comprehensive-exam',
      awardId: 'badge-first-aid-course',
      notesUk:
        'Кейс складу: небезпеки → пріоритет → тиск → аптечка. Не replay 01–15.',
    },
  ] satisfies CourseModule[],
}

export function getModuleByOrder(order: number): CourseModule | undefined {
  return firstAidCourse.modules.find((m) => m.order === order)
}

export function getModuleById(id: string): CourseModule | undefined {
  return firstAidCourse.modules.find((m) => m.id === id)
}
