# Integration risks — M08–M10 (AGENT Q Phase 1)

Base: `13c932f` · Дата: 2026-12-15  
Жорсткість: оцінки за **кодом base**, не за обіцянками авторів.

## Top risks (ordered)

### 1. Rhythm locked inside ScenarioRunner (CRITICAL)

**Факт:** немаєрику `rhythm` реалізовано в `ScenarioRunner` (`handleRhythmTap` / `finishRhythm`) + `HotspotScene`. Окремого `CompressionRhythm` **немає**.

**Чому болить:** M09 (30 компресій у циклі) і M10 (коротке resume після AED) потребують того самого контракту з `targetPressCount` / reset / без exam spoiler. Без extract B/C або дублюють логіку (заборонено), або ламають shared merge.

**Mitigation:** shared patch лише через координатора після proposal A; Q блокує PASS M09/M10 при другому rhythm-движку.

### 2. Timed 15s drill ≠ package “~30 compressions” (HIGH)

Base M08: `durationMs: 15000`. Пакет 01 вимагає лічильник/короткий demo (~30), не «медичну» тривалість.

**Ризик інтеграції:** M09 очікує stop-on-30; timed step не підходить без розширення `RhythmStep`.

### 3. Exam rhythm metrics spoiler (HIGH)

`ui.showRhythmMetrics: true` на сценарії CPR. У runner train показує tone bpm; треба незалежно перевірити, що exam **не** розкриває оцінку темпу.

### 4. Drag-place / hotspot ownership collisions (HIGH)

| Component | Current consumers | M08–M10 need |
|---|---|---|
| `HotspotScene` | M02/M04/M08 (+M10 place) | Zone + rhythm taps |
| `DragPlace` | M04, M05 | M10 dual pads (required by 03) |
| `ImageSelect` / `ChoiceSelect` | many | Overused as scaffold substitute |

M10 base **не** використовує `drag-place` для електродів → при додаванні легко зламати TQ/dressing, якщо правити механіку глобально.

### 5. Hands A/B/C indistinguishability (HIGH · educational)

Статичний перегляд `hands-a|b|c.png`: пози майже ідентичні. Коментар у `cpr-compressions.ts` визнає provisional `correctOptionId: 'b'`.  
**Навчання вибору рук на base — FAIL** до заміни ассетів/схем.

### 6. M09/M10 scaffolds far from package (HIGH · completeness)

| Module | Has | Missing vs 01/02/03 |
|---|---|---|
| M09 | 3× image-select + 1× choice 30:2 | ventilation hold, chest rise, 30:2 loop, alt continuous CPR, pause timing |
| M10 | power/pads image-select, multi-hotspot, safety choice | device UI, dual pad drag, analyze/shock state machine, A/B branches, CPR resume |

**Вердикт Phase 1:** scaffolds ≠ acceptance candidates.

### 7. Semantic asset misuse in M09 scaffold (MED)

`standing` як опція «без бар’єра» / «маска далеко» — порушує STD «не судити/підставляти за іменем» і плутає учня.

### 8. Single-press avgBpm fallback (MED)

`summarizeRhythm`: при `presses <= 1` → `avgBpm = presses * 4`. Крайовий прохід/провал за bpm можливий без реальної серії.

### 9. No touch/click dedupe / blur / pause tracking (MED)

`HotspotScene` фільтрує `isPrimary`, але немає явного вікна дедуплікації touch+click. Pause/blur для rhythm не відстежуються — пакет 01 вимагає.

### 10. M07 residual on same shared CSS/mechanics (MED · regression)

Base commit змінив thrust continuous pump + великі hand PNG. Незалежний browser QA цього rewrite у Phase 1 **не** виконувався (NOT RUN R-15…R-18). Інтеграція M08–M10 у `trainer.css` / mechanics може накрити M07.

### 11. i18n / CSS / registry merge conflicts (MED)

Три агенти торкаються сусідніх ключів `uk.ts`, префіксів CSS, статусів у `first-aid-course.ts`. Без координатора — високий ризик silent overwrite.

### 12. Award / progress coupling (LOW–MED)

Унікальні `badge-cpr-rhythm` / `badge-cpr-cycle` / `badge-aed` на base OK. Ризик: скидання progress або показ стартових інструкцій на result після shared TrainerApp правок.

---

## Shared file watchlist (Phase 2 diff must list)

- `web/src/runtime/ScenarioRunner.tsx`
- `web/src/engine/types.ts` · `scoring.ts` · `geometry.ts`
- `web/src/mechanics/HotspotScene.tsx` · `DragPlace.tsx` · (new rhythm extract)
- `web/src/ui/trainer.css`
- `web/src/content/i18n/uk.ts`
- `web/src/content/scenarios/registry.ts`
- `web/src/content/course/first-aid-course.ts`
- `web/src/assets/characterKit.ts`
- `web/src/progress/*`

Будь-яка зміна поза module-local ownership → перевірка «чи є coordinator ack».

---

## What Q will block on (Phase 2/3)

1. Другий rhythm engine у M09/M10.
2. Фіктивні «см» / сила / об’єм як scored metrics.
3. Exam spoiler zones / rate tips / correct-option coloring.
4. Award на exam fail.
5. Регресія обов’язкових операцій M04–M07 (drag/hotspot/thrust).
6. Медичні твердження без draft-маркування суперечностей.

Не блокує сам по собі: незавершений visual polish, якщо обов’язкова операція працює — але тоді вердикт **«Потребує доопрацювання»**, не «Готовий до приймання».
