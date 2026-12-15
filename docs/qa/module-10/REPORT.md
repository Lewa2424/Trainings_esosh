# M10 AED — звіт автора (AGENT C)

| Поле | Значення |
|---|---|
| Branch | `m10-aed` |
| Worktree | `e:\Programming\Trainings-wt\m10-aed` |
| Base | `13c932f` |
| Dev port | 5182 |
| Мед. статус | **draft** |
| Приймальний статус | **не READY** · внутрішня перевірка автора; «Готовий до приймання» лише після незалежного QA / замовника |

## 1. Що реалізовано

- Combined ознайомлення + практика (`AedTrainer`)
- Увімкнення навчального напівавтоматичного АЗД (кнопка живлення + UA-команди на екрані)
- Підготовка грудей (вибір дії)
- Два незалежні електроди: drag + tap-to-place, збереження на грудях
- Аналіз із перевіркою контакту; гілки «розряд рекомендовано» / «не рекомендовано»
- Кнопка розряду лише за командою; без натуралістичного «удару струмом»; без заяви що серце «запустилось»
- Негайне відновлення СЛР (короткий локальний фрагмент, сумісний з ритмом M08)
- Reset під час аналізу; спроби неактивного розряду фіксуються

## 2. Що виправлено під час QA

- Калібрування зон електродів (лівий електрод виходив за торс)
- Розмір наклеєних електродів зменшено
- Tap-to-place через клікабельні зони (надійніше для pointer/a11y)
- Центрування сцени на кроці живлення

## 3. Файли

- `web/src/modules/aed/*` (локальний тренажер)
- `web/src/content/scenarios/aed.ts`, `web/src/content/i18n/uk.ts`
- `web/src/content/course/first-aid-course.ts` (status in-progress)
- `web/src/runtime/ModuleRunner.tsx` (маршрут `aed` → див. shared patch request)
- `web/vite.config.ts` (port 5182)
- `web/public/assets/ui/aed-pad-a.svg`, `aed-pad-b.svg`
- `docs/modules/10-aed.md`, `10-aed-medical.md`
- `docs/qa/module-10/`, `docs/qa/parallel-m08-m10/*`
- `docs/asset-backlog.md` (M10 пункти)

M08/M09 сценарії та їхні механіки **не змінювались**.

## 4. Перевірки (фактично)

| Перевірка | Результат |
|---|---|
| `npm run build` | PASS |
| Intro → practice | PASS |
| Power on + UA command | PASS |
| Chest prep correct/wrong (train) | PASS (correct path) |
| Both pads place (tap) | PASS |
| Wrong pad side / neighbors | PARTIAL (код є; повний exam-прогін не закритий e2e) |
| Clear → analysis | PASS |
| Contact interrupt (train) | логіка є; окремий скрін не збережено |
| Shock advised + shock button | PASS |
| Inactive shock before arm | PASS |
| No-shock branch selected + analysis reached | PASS (reset mid-analysis before CPR end) |
| Immediate CPR resume after shock | PASS |
| Reset mid-analysis | PASS |
| Mobile 390×844, no H-scroll | PASS |
| Visual inspect screenshots | PASS (див. screenshots/) |
| Exam fail + award gate | PARTIAL (awardOnlyInExam у конфігу; повний exam e2e не прогнаний) |
| Viewports 1366 / 768 tablet | NOT RUN (час); 1920 і 390 перевірені |

## 5. Скріншоти

`docs/qa/module-10/screenshots/`

- `m10-02-briefing-1920.png`
- `m10-03-pads-1920.png`
- `m10-04-result-train-1920.png`
- `m10-05-pads-noshock.png`
- `m10-06-analysis-noshock.png` (аналіз; електроди на грудях)
- `m10-07-mobile-390.png`

## 6. Не перевірено / ризики

- Повний успішний/неуспішний exam e2e з нагородою
- Точна анатомічна верифікація зон експертом
- Фізичний touch-пристрій (лише desktop + mobile emulation)
- Регресія M01–M07 у цій гілці не запускалась (зміни локальні + ModuleRunner route)
- Shared CPR-фрагмент ще локальний адаптер

## 7. Недостатні ассети

Див. `docs/asset-backlog.md` § M10 (одягнений торс, фінальні якорі, екран реальної моделі АЗД).

## 8. Git

`c09d32084cc6686eaf3905beffa06d197e002374` (`c09d320`) on `m10-aed`.
