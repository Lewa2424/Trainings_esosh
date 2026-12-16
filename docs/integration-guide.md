# Підключення тренажерів Trainings до ESOSH

Цей документ описує **майбутнє** вбудовування інтерактивних мікротренінгів у сайт ESOSH.  
Поточна робоча директорія `Trainings` — **самостійна бібліотека** з автономною демонстраційною оболонкою. Інтеграція з живим ESOSH виконується **окремим етапом** в іншій робочій директорії.

Демонстраційний каталог (`CourseCatalog`) **не** є частиною продакшен-оболонки ESOSH. У продакшені потрібні лише **движок + сценарії + ассети + programmatic API**.

---

## 1. Що переносити

| Шар | Призначення | Куди в ESOSH |
| --- | --- | --- |
| `web/src/engine/` | Типи сценаріїв, scoring | Спільний пакет або `src/trainings/engine` |
| `web/src/mechanics/` | UI-механіки (hotspot, rhythm, hazard-detect, image-select) | Разом з engine |
| `web/src/runtime/` | `createTrainer`, `ScenarioRunner`, `ExternalAttemptPayload` | Публічний entry для хоста |
| `web/src/content/scenarios/` | JSON/TS сценарії модулів | Контент-пакети курсу |
| `web/public/assets/` | Графіка (`/assets/...`) | CDN або static host ESOSH |
| `web/src/progress/` | Опційно: локальний ProgressStore | Замінити на API ESOSH |

**Не переносити** як продуктову оболонку:

- демо-каталог курсу;
- демо-досягнення як «сертифікати»;
- будь-яку логіку реєстрації / оплати / адмінки з цієї бібліотеки (їх тут немає навмисно).

---

## 2. Принципи переносності

1. **Движок незалежний від домену** — немає hardcoded `esosh.*` URL у runtime.
2. **Лише відносні шляхи ассетів** — канонічно `/assets/...`; абсолютні Windows/Unix шляхи заборонені.
3. **База ассетів налаштовується** — `setAssetBaseUrl(base)` або `createTrainer({ assetBaseUrl })`.
4. **Програмний запуск** — хост монтує тренажер у свій DOM-вузол через `createTrainer`.
5. **Уніфікований результат** — `ExternalAttemptPayload` (schema `1.0.0`) для передачі назовні.
6. **Життєвий цикл** — `restart()`, `dispose()`, `getLastResult()`.

---

## 3. Programmatic API

Публічний entry (бібліотечний шар):

```ts
import {
  createTrainer,
  setAssetBaseUrl,
  getScenario,
  listScenarioIds,
  type ExternalAttemptPayload,
  type TrainerHandle,
} from '@esosh/trainings/runtime' // майбутній імпорт-пакет
```

### 3.1. `createTrainer(options)`

```ts
const handle: TrainerHandle = createTrainer({
  container: document.getElementById('trainer-root')!,
  scenarioId: 'scene-assessment', // або 'cpr-compressions'
  mode: 'train', // | 'exam'
  courseId: 'first-aid',
  moduleId: 'scene-assessment',
  moduleLabel: '01 · Оцінка місця події',
  assetBaseUrl: '', // або 'https://cdn.esosh.example/trainings'
  // progressStore: customStore, // опційно; за замовчуванням localStorage demo
  onComplete: (result, external) => {
    // result — внутрішній AttemptResult
    // external — ExternalAttemptPayload для API ESOSH
    void postToEsosh(external)
  },
})
```

### 3.2. Життєвий цикл

| Метод | Дія |
| --- | --- |
| `restart()` | Повторний mount сценарію (скидання UI/стану спроби) |
| `dispose()` | Unmount React, очищення контейнера, звільнення таймерів |
| `getLastResult()` | Останній `AttemptResult` або `null` |
| `getScenarioId()` | Id поточного сценарію |

**Обов’язково** викликати `dispose()` при виході зі сторінки модуля / зміні маршруту, щоб не залишати інтервали ритму та React root.

### 3.3. React-вбудовування без `createTrainer`

Якщо ESOSH уже на React, можна рендерити `ScenarioRunner` напряму:

```tsx
<ScenarioRunner
  scenario={getScenario('cpr-compressions')!}
  courseId="first-aid"
  moduleId="cpr-compressions"
  onBack={() => navigate('/course')}
  onComplete={(result) => {
    /* map to ExternalAttemptPayload via toExternalAttemptPayload */
  }}
/>
```

Демо-каталог при цьому **не** підключається.

---

## 4. Формат результату (`ExternalAttemptPayload`)

```ts
interface ExternalAttemptPayload {
  schemaVersion: '1.0.0'
  productId: string // default: 'esosh-trainings'
  courseId?: string
  moduleId?: string
  scenarioId: string
  scenarioVersion: string
  scoringVersion: string
  mode: 'train' | 'exam'
  passed: boolean
  criticalErrors: number
  awardId?: string // демо-ідентифікатор нагороди, НЕ сертифікат
  steps: StepResult[]
  startedAt: string // ISO-8601
  finishedAt: string
  durationMs: number
  locale: string
  demoOnly: true // у цій бібліотеці завжди true
}
```

### Очікувана інтеграція з ESOSH (майбутнє)

1. Хост приймає `ExternalAttemptPayload` у `onComplete`.
2. ESOSH зберігає attempt у **своїй** БД / прогресі користувача.
3. Поле `demoOnly: true` з бібліотеки **не** означає фінальний сертифікат; реальні сертифікати — відповідальність ESOSH і експертно узгодженого контенту.
4. При зміні схеми — bump `schemaVersion` і міграція на стороні хоста.

Поле `awardId` у демо — локальний бейдж (`badge-scene-assessment`, `badge-cpr-rhythm`, …). У продакшені ESOSH може ігнорувати його або мапити на внутрішні achievement-коди.

---

## 5. Ассети

- Каталог: `web/public/assets/` → у продакшені віддавати з того ж origin або CDN.
- Резолв: `resolveAssetSrc(assetId)` → `{assetBaseUrl}/assets/...`.
- Індекс: `assets/library-index.json` (опис бібліотеки; не обов’язковий для runtime).
- Character Kit і packs (`packs/m01-03`, …) уже зведені в канонічні шляхи `/assets/...`.

Рекомендація для ESOSH: задати `assetBaseUrl` на статичний префікс тренінгів, наприклад `''` (same-origin `/assets`) або повний CDN URL **без** слеша в кінці.

---

## 6. Сценарії та режими

- Кожен мікротренінг має стабільний `scenarioId` (наприклад `scene-assessment`, `cpr-compressions`).
- Каталог курсу (`first-aid-course.ts`) задає **навчальний порядок** 01–16; для ESOSH можна використати той самий маніфест або свій CMS-мапінг `moduleId → scenarioId`.
- Режими: `train` (підказки / retry) і `exam` (жорсткіша оцінка).
- `reviewStatus: 'draft'` — медичний зміст **не** затверджений для сертифікації, доки не пройде експертна перевірка (МОЗ №441 / ERC за доменом модуля).

- Ознайомчі секції (`InfoSection`) можуть мати необов’язкові `items`, `ordered`, `noteKey`, `figure` і `tone: 'memo'`; `info.layout: 'stacked'` — одна колонка читання (M12). Без цих полів секція рендериться як раніше.

Запуск **окремо**: `createTrainer({ scenarioId })`.  
Запуск **у складі курсу**: хост передає `courseId` + `moduleId` і сам керує навігацією між модулями.

---

## 7. Прогрес

У демо-оболонці: `createLocalProgressStore()` → `localStorage`.

Для ESOSH:

- не покладатися на demo localStorage як джерело істини;
- реалізувати `ProgressStore`-сумісний адаптер **або** лише слухати `onComplete` і писати в API;
- не змішувати демо-бейджі з реальними сертифікатами користувача.

---

## 8. Чеклист інтеграції (етап ESOSH)

- [ ] Підключити static `/assets` (або CDN + `assetBaseUrl`).
- [ ] Імпортувати runtime (`createTrainer` / `ScenarioRunner`).
- [ ] Вбудувати контейнер на сторінці модуля курсу.
- [ ] Передати `scenarioId`, `courseId`, `moduleId`, `mode`.
- [ ] Обробити `ExternalAttemptPayload` у своєму API.
- [ ] Викликати `dispose()` при unmount маршруту.
- [ ] Не підключати демо-каталог як UI продукту.
- [ ] Підтвердити експертний review контенту перед сертифікаційним режимом.
- [ ] Перевірити CSP / шляхи ассетів на staging ESOSH.

---

## 9. Обмеження поточного етапу

Навмисно **поза** межами `Trainings`:

- реєстрація користувачів;
- повноцінний особистий кабінет;
- інтеграція з БД ESOSH;
- платежі;
- реальні сертифікати;
- адмін-панель;
- комерційний сайт-платформа.

Демонстраційна оболочка — лише для запуску, QA та показу тренажерів.

---

## 10. Версіонування

При інтеграції фіксуйте разом:

- `scenario.version` / `contentVersion` / `scoringVersion`;
- `assetKitVersion` (наприклад `library@0.2.0`);
- `ExternalAttemptPayload.schemaVersion`.

Несумісні зміни payload — новий `schemaVersion` і явна міграція на стороні ESOSH.
