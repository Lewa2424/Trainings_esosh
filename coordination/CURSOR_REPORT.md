# Отчёт разработчика (Cursor)

**Задание:** Официальная передача M08 Codex + функциональная инспекция  
**Дата:** 2026-12-15  
**Ветка:** `integrate/m08-m10`  
**Product commit:** `3f1e0b4` (`3f1e0b48cdb348eba8ca7a78829f9215dba7a339`)  
**Handoff docs tip:** `54ccdb7` (`54ccdb7a17386083811209f354a65a759976d72a`) — `docs(coordination): handoff M08 to Codex for visual inspection`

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

### Handoff / перший прогін (до tip docs)

- [x] Browser 1366×768: train wrong/correct hands, zone miss/hit, rhythm 30 @ ~550 ms, complete, retry
- [x] Browser: exam critical zone fail (без нагороди) + exam pass з відзнакою
- [x] Debounce подвійного кліку (c1=c2=1)
- [x] Idle sidebar без метрик; preview лише supine-side
- [x] PointerEvent API присутній (не заміна physical touch)

### Recheck після tip `54ccdb7` (Cursor, без змін product)

- [x] Vite `127.0.0.1:5173` відповідає
- [x] Playwright 1366×768: train pass (без відзнаки), exam zone critical fail (без відзнаки), exam pass з «Відзнака «Контроль ритму»»
- [x] Debounce повторно: подвійний клік → `Натискання 1 / 30`
- [x] Idle briefing без фейкових метрик; preview `supine-side`
- [ ] Повний matrix 1920 / 768 / 390 для функціоналу — **не проганявся в recheck**
- [ ] Physical touch device
- [ ] Регресія M01–M07 / M09–M10 після інтеграції Codex

Свідчення: `docs/qa/module-08/func-inspect/` (`RECHECK-2026-12-15.md`, `recheck-*-1366.png`), також `docs/qa/module-08/v021/`

## Відомі недоліки

Див. `ISSUES.md`: M08-001…005. Візуальну глибину не дублюємо — зона Codex.  
M08-005 підтверджено на recheck (рядок результату exam fail).

## Codex

- Очікується `CODEX_REPORT.md` + візуальні правки у гілці від tip `54ccdb7`.
- Не редагувати одночасно ті самі файли, що Codex у своїй гілці.
- Після повернення правок Codex: інтеграція + функціонал/регресія (окреме завдання). **Product-код M08 не чіпати до цього.**

## Готовність до передачі Codex

- [x] Так — product commit `3f1e0b4` + docs handoff `54ccdb7`

## Примітка

Медичний статус **draft**. Не READY. M09–M16 не змінювались у цій передачі.  
Цей recheck **не** створював product-комітів і **не** змінював HotspotScene / ScenarioRunner / `cpr-compressions.ts`.
