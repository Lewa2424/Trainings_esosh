# QA · Модуль 01 — Оцінка місця події

Дата: 2026-12-15  
Сценарій: `scene-assessment` v0.3.0-draft  
Середовище: Vite dev `http://127.0.0.1:5173/` · Playwright

## Роздільні статуси

| Шар | Статус |
| --- | --- |
| Технічна реалізація | implemented (3 кроки + scenario.ui) |
| Повнота інтерактивних операцій | demo-complete (hazard-detect на сцені ДТП; ЗІЗ/рішення з context scene) |
| Візуальна готовність | demo (без CPR-метрик і standing у шапці; сцена домінує) |
| Браузерне тестування | **passed** (див. нижче) |
| Медична верифікація | draft / pending-expert |

## Сценарії тестування

| # | Сценарій | Результат |
| --- | --- | --- |
| 1 | Train · правильні дії (3 небезпеки → рукавички → безпека місця) | PASS + відзнака m01 |
| 2 | Exam · підтвердити огляд без небезпек | FAIL · критична на find-hazards |
| 3 | Exam · правильні небезпеки/ЗІЗ → «одразу підійти» | FAIL · критична на approach |
| 4 | Повторний запуск (Спробувати ще) | OK |
| 5 | Desktop layout | немає «Темп/Натискання»; немає `.trainer__canon` |
| 6 | Mobile 390×844 | сцена + панель стеком, кроки клікабельні |

## Скріншоти

| Файл | Зміст |
| --- | --- |
| `01-catalog-desktop.png` | Каталог: лише 01/08 відкривні |
| `02-idle-briefing.png` | Idle М01 без CPR-chrome |
| `03-hazards-scene.png` | Інтерактивна сцена небезпек |
| `04-hazards-marked.png` | 3/3 позначено |
| `05-ppe-select.png` | ЗІЗ на тлі сцени |
| `06-approach-decision.png` | Рішення про наближення |
| `07-train-pass-result.png` | Успішний результат train |
| `08-exam-critical-fail.png` | Exam critical без небезпек |
| `09-exam-approach-critical.png` | Exam critical на підході |
| `10-mobile-hazards.png` | Mobile · крок небезпек |
| `11-catalog-mobile.png` | Mobile · каталог |

## Обмеження

- Координати hotspot — draft (візуальне калібрування ще потрібне на реальних пікселях сцени).
- ЗІЗ і рішення — вибір з панелі на тлі сцени, не drag-and-drop об’єктів.
- `npm run build` — OK окремо; не замінює цей звіт.
