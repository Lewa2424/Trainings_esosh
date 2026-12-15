# Прогрес розробки — курс «Домедична допомога»

Оновлено: 2026-12-15

## Методична модель

| Тип | Призначення | Попередня класифікація |
|---|---|---|
| `informational` | Ознайомчий матеріал без оцінки | 01, 03, 12, 14 |
| `interactive` | Практичний тренажер | 04–06, 08–11, 13, 16 |
| `combined` | Текст + подальша практика | 02, 07, 15 |

Тип задається `scenario.kind` (+ `course.modules[].kind`).  
Движок: `ModuleRunner` → `InformationalViewer` / `ScenarioRunner` / `CombinedModuleRunner`.

## Статуси

| № | kind | Каталог | Примітка |
|---|---|---|---|
| **01** | informational | **ready** | Ознайомчий demo QA |
| 02–07, 09–16 | за класифікацією | planned | scaffolds |
| **08** | interactive | in-progress | CPR; регресія після UI |

Механіка `hazard-detect` збережена в бібліотеці (не в М01).

## QA М01 informational

`docs/qa/module-01-info/` — без train/exam/таймерів/hotspot; лише «Ознайомився. Далі».
