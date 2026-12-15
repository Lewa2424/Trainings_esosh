# Coordinator setup — parallel M08–M10

Дата: 2026-12-15  
Роль: COORDINATOR (setup only; product work not started)  
Медичний статус модулів: **draft** · фінальний READY не присвоювати · після QA лише «Готовий до приймання»

## Base commit

| Поле | Значення |
|---|---|
| SHA | `13c932f227d1e010bfd23cade172d9af69e2ee5b` |
| Short | `13c932f` |
| Message | `fix(m07): continuous abdominal thrust pump and pack hand cards` |
| Parent | `903f015` (hand cards pack assets) |

У базовий commit увійшли лише узгоджені зміни закриття M07 + файл пакету промптів:

- `web/src/mechanics/ThrustGesture.tsx` — continuous pump (перетин верхньої дуги)
- `web/src/ui/trainer.css` — thrust UI + portrait hand cards
- `web/src/content/scenarios/airway-obstruction.ts` — прибрано `clearAfterCount: 3` (серія до `maxCount: 5`)
- `web/src/content/i18n/uk.ts` — cue для нового жесту
- `web/public/assets/ui/abd-hands-{correct,ribs,low}.png` — повні pack PNG (~1.5 MB кожен)
- `ESOSH_M08-M10_parallel_prompts.txt`

**Не** включено в базу: незакомічені QA-скрини `docs/qa/module-07/v032/`, backup `*.bak-*`, прототипи, Character Kit preview, `web/scripts/qa_m07_v032.mjs`.

## Worktrees (verified)

Усі стартують від **одного** SHA `13c932f`. Паралельне редагування в спільному `e:\Programming\Trainings` **заборонено**.

| Agent | Branch | Path | Port (dev) | Storage isol. |
|---|---|---|---|---|
| A · M08 | `m08-chest-compressions` | `e:\Programming\Trainings-wt\m08-chest-compressions` | **5180** | окремий browser profile / localStorage key suffix `-m08` |
| B · M09 | `m09-cpr-cycle` | `e:\Programming\Trainings-wt\m09-cpr-cycle` | **5181** | `-m09` |
| C · M10 | `m10-aed` | `e:\Programming\Trainings-wt\m10-aed` | **5182** | `-m10` |
| Q · QA | `qa-m08-m10` | `e:\Programming\Trainings-wt\qa-m08-m10` | **5183** | окрема `docs/qa/…` (не чіпати product code авторів) |

Перевірка (виконано):

```
git -C <path> rev-parse --abbrev-ref HEAD  → branch вище
git -C <path> rev-parse HEAD               → 13c932f227d1e010bfd23cade172d9af69e2ee5b
```

Запуск dev у worktree:

```bash
cd web && npm run dev -- --port 5180 --strictPort
```

(аналогічно 5181 / 5182 / 5183).

Інтеграційна гілка / спільний checkout: `e:\Programming\Trainings` · `master` · той самий base SHA на момент setup. Координатор інтегрує сюди пізніше. Worktree QA позначено `locked` git-ом (захист від випадкового remove).

## Shared checkout cleanliness

- Tracked working tree: **clean** (немає modified/staged після base).
- Untracked leftovers у головному checkout **є** (QA crops M07, backups, kit previews) — **не чіпати / не змішувати** з роботою A/B/C/Q.
- Для координації: safe. Для «стерильного» дерева — лише cosmetic clutter, не блокер.

## Existing scaffolds (as of base)

| Module | Scenario id | File | Status |
|---|---|---|---|
| M08 | `cpr-compressions` | `web/src/content/scenarios/cpr-compressions.ts` | working interactive (v0.1.0); needs **revision**, not rewrite |
| M09 | `rescue-breaths-cpr-cycle` | `web/src/content/scenarios/rescue-breaths.ts` | draft scaffold: image/choice only; **no** real 30:2 / ventilation mechanic |
| M10 | `aed` | `web/src/content/scenarios/aed.ts` | draft scaffold: image/hotspot/choice; **no** device UI / dual pads drag / CPR resume |

Каталог: M08 `in-progress`, M09/M10 `planned` (`first-aid-course.ts`). Registry уже реєструє всі три id.

## Shared vs module-local inventory

### SHARED (зміни лише через координатора)

| Area | Paths |
|---|---|
| Engine types / scoring | `web/src/engine/types.ts`, `web/src/engine/scoring.ts` |
| Runner / runtime | `web/src/runtime/ScenarioRunner.tsx`, `web/src/runtime/*` |
| Registry / course | `web/src/content/scenarios/registry.ts`, `web/src/content/course/first-aid-course.ts` |
| Global CSS | `web/src/ui/trainer.css` |
| i18n root object | `web/src/content/i18n/uk.ts` (ключі інших модулів не чіпати) |
| Asset index | `web/src/assets/characterKit.ts` |
| Demo shell | `web/src/ui/TrainerApp.tsx`, catalog components |
| Progress / awards | `web/src/progress/*` |

### MODULE-LOCAL (власність агента)

| Agent | Owns |
|---|---|
| A | `cpr-compressions.ts`, локальні M08 CSS-класи з префіксом, локальні ассети з унікальними іменами, `docs/qa/module-08/`, `docs/modules/` для M08 |
| B | `rescue-breaths.ts`, новий локальний ventilation / cycle UI, M09 docs/tests |
| C | `aed.ts`, локальний AED device UI, M10 docs/tests |
| Q | лише `docs/qa/parallel-m08-m10/` (+ ізольовані тести без product edits) |

Механіки в `web/src/mechanics/*` — **спільний шар**. Нові файли механік дозволені як proposal; реєстрація в `ScenarioRunner` = shared patch через координатора. Локальний test adapter у worktree OK, якщо явно відокремлений від portable diff.

## Compression / Rhythm contract (for M09 / M10)

### Current fact (no separate component)

Ритм компресій **вбудований** у `ScenarioRunner` (`handleRhythmTap` / `finishRhythm`) + `HotspotScene`, тип кроку `RhythmStep`, підсумок `summarizeRhythm()`.

**Scenario config (`RhythmStep`):**

```ts
mechanic: 'rhythm'
sceneAssetId: string
requireRegionId: string
regions: SceneHotspot[]
durationMs: number
targetBpm: [number, number]       // M08: [100, 120]
goodIntervalMs: [number, number]  // M08: [500, 600]
minAccuracy: number               // M08: 0.9
minRhythmRatio: number            // M08: 0.7
```

**Events:**

```ts
AssessmentEvent {
  stepId, type: 'rhythm-tap', ok, at,
  meta: { goodInterval, x, y }
}
```

**Step metrics on complete:**

```ts
{ presses, accuracy, rhythmRatio, avgBpm }
```

**Pass rule (current):**  
`accuracy >= minAccuracy && rhythmRatio >= minRhythmRatio && avgBpm ∈ targetBpm`.

**UI flags:** `scenario.ui.showRhythmMetrics` — у train показує bpm tone; у exam не розкривати оцінку темпу підказкою.

**Known gaps vs package 01_M08 (Agent A must address in revision):**

- Тривалість зараз `durationMs: 15000`, не «~30 компресій».
- Немає явного debounce touch/click double-count.
- Немає окремого reusable React API для вставки в M09 cycle / M10 resume.
- «Стійкий ритм» ≈ avgBpm + rhythmRatio; пакет вимагає збереження відхилень / частки інтервалів — частково є (`rhythmRatio`), пороги draft.

### Proposed reusable interface (minimal shared patch — NOT applied yet)

Мета: M09/M10 не дублюють движок ритму. Agent A пропонує витяг; координатор застосовує на integration.

```ts
/** Proposed — coordinator-owned when applied */
export interface CompressionSessionConfig {
  sceneAssetId: string
  requireRegionId: string
  regions: SceneHotspot[]
  /** Prefer count target for cycle fragments; duration optional */
  targetPressCount?: number      // e.g. 30 for M09 cycle phase
  durationMs?: number            // legacy M08 timed drill
  targetBpm: [number, number]
  goodIntervalMs: [number, number]
  minAccuracy: number
  minRhythmRatio: number
  trainMode: boolean
  showRateFeedback: boolean      // false in exam / device-command phases
}

export interface CompressionSessionMetrics {
  presses: number
  accuracy: number
  rhythmRatio: number
  avgBpm: number
  goodIntervals: number
  pauseCount?: number
}

export type CompressionSessionEvent =
  | { type: 'press'; ok: boolean; at: number; intervalMs?: number; goodInterval?: boolean }
  | { type: 'pause'; at: number }
  | { type: 'reset' }
  | { type: 'complete'; metrics: CompressionSessionMetrics; passed: boolean }

/** Component / hook contract */
// <CompressionRhythm config={...} onEvent={...} onComplete={(passed, metrics) => void} />
// Must: primary pointer only; ignore key-repeat; dedupe touch+click; survive blur; resettable.
```

**Adapter until extract lands:** M09/M10 можуть тимчасово:

1. Використовувати існуючий `mechanic: 'rhythm'` step у власному сценарії (обмежено — повний step у runner), **або**
2. Тримати локальний stub, що емулює `CompressionSessionEvent` для unit/UI, і підключити реальний компонент після shared patch.

Фінальна інтеграція M09/M10 **залежить** від сумісного контракту M08; повна візуальна доробка M08 не блокує локальну розробку B/C.

### Minimal shared patch candidates (coordinator queue)

1. Extract `CompressionRhythm` (+ optional hook) from `ScenarioRunner` rhythm handlers; keep `RhythmStep` wiring.
2. Extend `RhythmStep` with optional `targetPressCount` (stop on N presses) for 30:2 / short AED resume.
3. Registry/course status bumps only at integration.
4. New mechanic type only if extract cannot stay behind existing `rhythm` id — prefer reuse.

**Do not** invent a second rhythm engine in M09/M10 branches.

## M07 residual risks (honest)

1. **Thrust gesture rewrite** у базі **не** пройшов окремий незалежний browser QA у цьому setup-ході; є лише заморожений код + незакомічені скрини в `docs/qa/module-07/v032/` (untracked).
2. Прибрано `clearAfterCount: 3` → clearance лише після `maxCount: 5` — зміна поведінки контрольного/навчального сценарію.
3. Hand-card PNG ~1.5 MB × 3 — ризик ваги бандла / повільного decode на mobile.
4. Threshold arc / zone visibility у control mode може суперечити «не розкривати відповідь» — перевірити при регресії M07 після інтеграції.
5. Медичний статус M07 лишається **draft**; каталог уже `ready` / «Готовий до приймання» — база не змінює цей статусний ярлик.

## Blockers

| ID | Severity | Note |
|---|---|---|
| — | none for launch | Ізоляція worktree готова; shared contract задокументований |
| B1 | soft | Немає витягнутого `CompressionRhythm` — B/C стартують з adapter/stub + proposal до координатора |
| B2 | soft | M09/M10 scaffolds далекі від пакетних вимог — очікувано, не блокер setup |
| B3 | info | Untracked clutter у main checkout — не змішувати з agent commits |

## Ownership / integration order (later)

1. Agents A/B/C/Q працюють у своїх worktrees; commit лише свою гілку; **no push/merge**.
2. Shared runtime patches → proposal → coordinator applies on `master` / integration.
3. Integrate **M08 → M09 → M10** (M09/M10 reuse compression contract).
4. Q перевіряє **unified** commit; defect table; retest after fixes.
5. Stop for user acceptance of all three; M11–M16 untouched; medical **draft**.

## Recommended next step

**READY to launch Agents A / B / C / Q** in the worktrees above.

- A: revision M08 + publish compression contract confirmation / extract proposal.  
- B/C: local modules against documented contract + stubs; no parallel engine.  
- Q: phase-1 matrix from base `13c932f` only (docs/tests).  

Не оголошувати модулі «done» до реального QA. Не READY — лише «Готовий до приймання» після підтвердженої незалежної перевірки.
