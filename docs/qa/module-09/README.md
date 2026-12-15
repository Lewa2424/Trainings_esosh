# QA — Module 09 «Штучні вдихи та цикл СЛР»

| Поле | Значення |
|---|---|
| Branch | `m09-cpr-cycle` |
| Worktree | `e:\Programming\Trainings-wt\m09-cpr-cycle` |
| Dev port | **5181** |
| Medical | **draft** |
| Product READY | **ні** |
| Catalog | `in-progress` → після незалежного QA лише «Готовий до приймання» |

## Що перевірено фактично

| Сценарій | Результат | Evidence |
|---|---|---|
| Build `tsc -b` + `vite build` | PASS | CLI |
| Ознайомлення (combined info) | PASS | `m09-01-info.png`, `m09-08-info-390.png` |
| Підготовка шляхів / маска | PASS | `m09-02-airway.png` |
| Практика вдихів (~1 с, підйом) | PASS | `m09-03-vent-practice.png` |
| Цикл 1: 30 → вдихи без «Далі» | PASS | `m09-04-cycle1-ventilate.png` |
| ≥2 цикли 30:2 (train pass) | PASS | `m09-06-train-pass.png` |
| Дві невдалі вдихи → компресії | PASS | CDP: phase `Цикл: 2/2` після short holds |
| Гілка безперервних компресій | PASS | `m09-07-continuous-pass.png` |
| Чесні метрики на фіналі | PASS | текст «Не виміряно: об’єм…» |
| Reset фази (кнопка «Скинути») | PASS (smoke) | кнопка присутня на cycle UI |
| Горизонтальний overflow ~982×924 | PASS | `overflowX: false` |
| Viewport 390 info | PASS (перегляд) | `m09-08-info-390.png` |
| Viewport 768 info | PASS (кадр) | `m09-09-info-768.png` |

## Не перевірено / обмеження

- Повний **exam fail/pass** з нагородою (awardOnlyInExam) — не прогнано end-to-end окремим сценарієм.
- Фізичний touch на реальному телефоні — лише pointer/CDP і mobile metrics override.
- Інтеграція зі спільним `CompressionRhythm` M08 — **локальний адаптер**; фінальна перевірка після merge координатора.
- Viewport 1920×1080 і 1366×768 practice frames — не всі збережені окремими файлами (перевірка на ~982 і 390/768).
- Регресія M01–M07 — не в scope Agent B.
- Медична верифікація — **не виконана** (draft).

## Виправлення під час QA

1. Прибрано технічний текст «адаптер / CompressionRhythm» з UI.
2. Прибрано англ. «draft» з користувацьких рядків.
3. Лічильник спроб вдиху обмежено `min(n, max)`.
4. У train довга пауза >10 с — попередження, не авто-fail (у exam — критично).

## Adapter vs portable

Див. `docs/qa/parallel-m08-m10/m09-shared-patch-request.md`.

## Готовність (чесно)

Модуль **не READY**. Технічна реалізація M09 у worktree готова до інтеграції координатора та незалежного QA. Статус для каталогу зараз `in-progress`.
