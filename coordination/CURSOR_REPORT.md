# Отчёт разработчика (Cursor)

**Задание:** Официальная передача M08 Codex + функциональная инспекция (этап 1)  
**Дата:** 2026-12-15  
**Ветка:** `integrate/m08-m10`  
**Product commit:** `3f1e0b4` (`3f1e0b48cdb348eba8ca7a78829f9215dba7a339`)  
**Handoff docs tip:** следующий commit после этого отчёта (`docs(coordination): handoff M08 to Codex`)

## Что реализовано (состояние M08 0.2.1-draft)

- Combined: ознайомлення + практика (ScenarioRunner).
- Брифінг: одна ілюстрація `supine-side`; сайдбар до старту — лише режим + «Почати».
- Крок 1: `choice-select` положення рук (текст; без геометричних SVG).
- Крок 2: `hotspot` на `chest-closeup`, критична помилка в exam.
- Крок 3: `rhythm` на `hands-a`, 30 натискань, 100–120/хв, debounce, метрики лише на кроці ритму.
- `awardOnlyInExam`: train → «Завдання виконано» без відзнаки; exam pass → «Відзнака «Контроль ритму»».
- Умовна анімація натискання (`HotspotScene` is-pressing).

## Що виправлено нещодавно (у product commit handoff)

- Прибрано овали/подвійний preview; графічна ревізія сцен за етапами.
- Очищення idle-метрик сайдбара (0/3, фейковий час 15 с, дубль статусу).

## Змінені файли (product)

- `web/src/content/scenarios/cpr-compressions.ts`
- `web/src/content/i18n/uk.ts`
- `web/src/assets/characterKit.ts`
- `web/src/mechanics/HotspotScene.tsx`
- `web/src/runtime/ScenarioRunner.tsx`
- `web/src/ui/trainer.css`
- `docs/asset-backlog.md`
- `docs/modules/08-cpr-compressions.md`

## Перевірки (фактично виконані)

- [x] Browser 1366×768: train wrong/correct hands, zone miss/hit, rhythm 30 @ ~550 ms, complete, retry
- [x] Browser: exam critical zone fail (без нагороди) + exam pass з відзнакою
- [x] Debounce подвійного кліку (c1=c2=1)
- [x] Idle sidebar без метрик; preview лише supine-side
- [x] PointerEvent API присутній (не заміна physical touch)
- [ ] Повний matrix 1920/768/390 для функціоналу
- [ ] Physical touch device
- [ ] Регресія M01–M07 / M09–M10 після інтеграції Codex

Свідчення: `docs/qa/module-08/func-inspect/`, `docs/qa/module-08/v021/`

## Відомі недоліки

Див. `ISSUES.md`: M08-001…005. Візуальну глибину не дублюємо — зона Codex.

## Codex

- `CODEX_REPORT.md` на момент передачі ще шаблон (очікується звіт Codex).
- Не редагувати одночасно ті самі файли, що Codex у своїй гілці.
- Після повернення правок Codex: інтеграція + функціонал/регресія (окреме завдання).

## Готовність до передачі Codex

- [x] Так — product commit + docs handoff commit (див. Git log)

## Примітка

Медичний статус **draft**. Не READY. M09–M16 не змінювались у цій передачі.
