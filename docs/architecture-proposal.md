# ESOSH Interactive Safety Training — архітектурна пропозиція

Статус: **для узгодження**  
Дата фіксації: 2026-12-14  
Пов’язані матеріали: [character-kit.md](character-kit.md), прототип [`prototypes/ESOSH_CPR_trainer.html`](prototypes/ESOSH_CPR_trainer.html)

## Вердикт

Проект технічно реалізований на веб-стеку без ігрового движка.  
Прототип СЛР доводить механики hotspot + rhythm і режими train/exam, але **не є** фінальною архітектурою. Потрібен scenario-driven engine + бібліотека механик + Character Kit.

## Цільова схема

```text
App Shell (каталог, режими, i18n, прогрес)
├── Content (JSON scenarios / courses)
├── Training Engine (session, steps, scoring, modes)
├── Mechanics (hotspot, image-select, rhythm, …)
├── Scene Runtime (pose, layers, overlays)
├── Asset Kit (character / equipment / UI)
└── Persistence Adapter (local → ESOSH API)
```

Новий тренінг = новий JSON + ассети (+ нова механіка лише за потреби), без правок існуючих сценаріїв.

## Рекомендований стек (чекає OK)

- TypeScript + Vite
- React (або Vue) лише для shell
- Механіки — чисті TS-модулі
- JSON Schema для сценаріїв
- Прогрес MVP: local adapter; ESOSH — після аудиту БД

## MVP

- Engine + schema
- Механіки: `image-select`, `hotspot`, `rhythm`, `assessment`
- Один мікротренінг СЛР (руки → зона → ритм)
- Character Kit v0 (див. character-kit.md)
- Локальний прогрес + одне досягнення
- UI: `uk` (каркас `en`)
- Без ESOSH API, платежів, конструктора, решти 14 модулів

## Відкриті питання для узгодження

1. Стек TypeScript + Vite + React shell — ок?
2. Character Kit (пози/шари), не Three.js на етапах 1–3 — ок?
3. MVP = лише CPR на новому engine — ок?
4. Прогрес до ESOSH — локальний adapter — ок?
5. Мова MVP: лише `uk` чи одразу `uk`+`en`?
