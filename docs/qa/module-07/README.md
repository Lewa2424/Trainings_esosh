# QA · Модуль 07 «Стороннє тіло в дихальних шляхах» (v0.3.2-draft)

Статус каталогу: **Готовий до приймання** · медичний статус: **draft**

## Приймальні правки v0.3.2 (графічна доробка)

| Зауваження | Результат |
|---|---|
| Рука поштовху без білого прямокутника | OK · `m07-backblow-hand.png` RGBA (кути alpha=0; перевірка magenta) |
| Пропорції / орієнтація руки + нахил | OK · `m07-bent-back` + CSS strike 420 мс |
| Синхрон анімації та лічильника | OK · лічильник після `HAND_ANIM_MS` (1/5 після удару) |
| Три варіанти рук (пакет step07, однаковий масштаб) | OK · `abd-hands-*` з `ESOSH_M07_step07_hand_positions` |
| Без сцени-спойлера на виборі рук | OK · лише `abd-hands-*`; exam без `choking-rescuer-pose` |
| Без підсвітки зони в контролі | OK · `.series-tap__target` count=0 у exam |
| Без овалів / геометричних «людинок» | OK · фото Character Kit |
| Регламент Character Kit / SVG / anti-spoiler | OK · `.cursor/rules/project-standards.mdc` §7 |

## Прогони

| Сценарій | Результат |
|---|---|
| Навчання: поштовхи 5/5 → руки → thrust clearAfter 3 | OK |
| Перевірка: руки без spoiler; спина без target | OK |
| Viewport 1920 / 1366 / 768 / 390 (етап рук / thrust) | OK · `v032/` |
| `npm run build` | OK |

## Візуальна інспекція скріншотів

Фактично відкрито й переглянуто ключові кадри в `v032/` (info, back blows + strike, hands train/exam/mobile, thrust cleared).

Залишок (не блокує техн. приймання): `m07-bent-back` = поворот standing-back; clasp з `gloved-hand-grip` не ідеальний Heimlich fist-wrap — див. backlog.

## Недостатні ассети

Див. `docs/asset-backlog.md` (розділ M07).

## Файли скріншотів

`docs/qa/module-07/v032/`
