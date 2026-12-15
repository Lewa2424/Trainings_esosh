# Прогрес розробки — курс «Домедична допомога»

Оновлено: 2026-12-15

## Статуси (після аудиту)

| № | Каталог | Техніка | Операції | Візуал | Browser QA | Медицина |
|---|---|---|---|---|---|---|
| **01** | **ready** | implemented | demo-complete | demo | **passed** | draft |
| 02–07, 09–16 | planned | scaffold | incomplete | cpr-shell→fixed engine | not-run | draft |
| **08** | in-progress | implemented | MVP CPR | needs regression after UI refactor | not-run this pass | draft |

Аудит: `docs/module-audit.md`  
QA М01: `docs/qa/module-01/`

## Виправлення движка (обов’язкові)

- `scenario.ui` керує preview / rhythm / hazard метриками
- Прибрано `standing` з шапки
- Idle більше не дефолтить на `chest-closeup`
- Сцена домінує в layout; CPR-метрики лише якщо `showRhythmMetrics`
- Відзнака з `awardLabelKey` (не «Контроль ритму» для всіх)

## Далі

Масова доробка 02–16 — **після узгодження якості модуля 01**.
