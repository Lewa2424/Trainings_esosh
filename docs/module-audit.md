# Аудит модулів 01–16 (2026-12-15)

Контекст: статуси **READY** були призначені передчасно. Більшість модулів відкривались через спільний `ScenarioRunner`, успадкований від UI компресій СЛР (метрики темпу/натискань, idle-прев’ю `chest-closeup`, іконка `standing` у шапці).

Легенда статусів після аудиту:

| Поле | Значення |
| --- | --- |
| Технічна реалізація | scaffold / partial / implemented |
| Повнота операцій | incomplete / partial / complete |
| Візуальна готовність | cpr-shell / draft / demo |
| Браузерне QA | not-run / failed / passed |
| Медична верифікація | draft / pending-expert |
| Каталог | **не ready**, доки немає browser QA |

Спільні дефекти движка (до виправлення в цій ітерації):

1. Idle-прев’ю за замовчуванням = `chest-closeup` (СЛР).
2. Завжди видимі метрики: Темп / Час / Натискання / Зона.
3. `standing` у правому верхньому куті кожного тренажера.
4. `result.award` текст «Контроль ритму» для всіх модулів.
5. Layout 1.35fr / 1fr — сцена недостатньо домінує.
6. Багато модулів підміняють графічну операцію `choice-select` / `image-select` без робочої сцени.

---

## 01 · Оцінка місця події (`scene-assessment`)

| Критерій | Оцінка |
| --- | --- |
| Тип (оновлено) | **informational** |
| Операції фактично | Читання + кнопка «Ознайомився. Далі» (без оцінки) |
| Ассети | `scene.road-accident` (hero) |
| Механіки в модулі | немає (hazard-detect лишився в бібліотеці) |
| Відповідність новій концепції | **так** (demo QA `docs/qa/module-01-info/`) |
| Каталог | **ready** |

## 02 · Первинний огляд (`primary-survey`)

| Критерій | Оцінка |
| --- | --- |
| Операції | hotspot плечі → image-select airway → hotspot груди → image-select «виклик» |
| Ассети | `supine-side`, `airway-head-profile`, `head-front-closed`, `standing`, `chest-closeup`, `ui.phone-frame`, kit |
| Механіки | hotspot, image-select |
| Заглушки | немає послідовних станів огляду; phone як «картка» |
| Успадковано від СЛР | shell; `chest-closeup` у кроці дихання (доречно частково) |
| ТЗ | **не відповідає** повноцінному інтерактивному огляду |
| Статус | **planned** (scenario scaffold) |

## 03 · Виклик допомоги (`emergency-call`)

| Критерій | Оцінка |
| --- | --- |
| Операції | image-select телефон → 3× choice-select текст |
| Ассети | `ui.phone-frame`, standing, kit |
| Механіки | image-select, choice-select |
| Заглушки | немає віртуального діалогу/екрана телефону; текст замість UI дзвінка |
| Успадковано від СЛР | shell |
| ТЗ | **не відповідає** (потрібен віртуальний телефон + діалог) |
| Статус | **planned** |

## 04 · Зовнішня кровотеча (`external-bleeding`)

| Критерій | Оцінка |
| --- | --- |
| Операції | hotspot → choice+kit → hold-pressure → drag-place → dual assess |
| Ассети | casualty-arm / wound / pressure-hand / dressing refs; kit sprites |
| Механіки | hotspot, choice-select, hold-pressure, drag-place |
| Заглушки | графічний backlog (ракурс/сітка на частині frames) — не блокує |
| Успадковано від СЛР | ні (власна сцена, без rhythm metrics) |
| ТЗ | відповідає (combined = info + practice) |
| Статус | **прийнято** (техн. v0.3.2) · медицина **draft** |

## 05 · Турнікет (`tourniquet`)

| Критерій | Оцінка |
| --- | --- |
| Операції | info → need → kit → place → strap → windlass → secure → dual assess → time → aftercare |
| Ассети | tourniquet sprite + limb series; casualty overview |
| Механіки | choice, image-select, drag-place, strap-tighten, windlass-turn, device-secure, time-mark |
| Заглушки | графічний backlog (ракурс/2-й ТQ/стани); програмні шари bleed/rod |
| Успадковано від СЛР | ні |
| ТЗ | відповідає (combined) у межах draft-графіки |
| Статус | **готовий до приймання** (v0.3.0) · медицина **draft** |

## 06 · Тампонування (`wound-packing`)

| Критерій | Оцінка |
| --- | --- |
| Операції | choice + 3× image-select по packing refs |
| Ассети | gauze, shears, TQ, packing-* refs, standing, marker |
| Механіки | choice-select, image-select |
| Заглушки | немає інтерактивного заповнення рани |
| Успадковано від СЛР | shell |
| ТЗ | **не відповідає** |
| Статус | **planned** |

## 07 · Обструкція шляхів (`airway-obstruction`)

| Критерій | Оцінка |
| --- | --- |
| Операції | image-select choking → choice кашель → image-select bent → choice thrusts |
| Ассети | choking sprites/refs, standing, sitting |
| Механіки | image-select, choice-select |
| Заглушки | немає серії ударів/поштовхів як дій |
| Успадковано від СЛР | shell |
| ТЗ | **не відповідає** |
| Статус | **planned** |

## 08 · Компресії (`cpr-compressions`)

| Критерій | Оцінка |
| --- | --- |
| Операції | image-select руки → hotspot зона → rhythm |
| Ассети | hands-a/b/c, chest-closeup |
| Механіки | image-select, hotspot, rhythm |
| Заглушки | глибина не вимірюється (відомо); hands-b provisional |
| Успадковано від СЛР | **це і є оригінальний СЛР-модуль** — shell доречний |
| ТЗ | **близько до MVP СЛР**; потрібна регресія після правок shell |
| Статус | **in-progress** (не ready до регресії після UI-refactor) |

## 09 · Вдихи / цикл (`rescue-breaths-cpr-cycle`)

| Критерій | Оцінка |
| --- | --- |
| Операції | 3× image-select + choice 30:2 |
| Ассети | airway/mask refs |
| Механіки | image-select, choice-select |
| Заглушки | немає реальних вдихів/циклу з компресіями |
| Успадковано від СЛР | shell + частково CPR assets |
| ТЗ | **не відповідає** |
| Статус | **planned** |

## 10 · AED (`aed`)

| Критерій | Оцінка |
| --- | --- |
| Операції | image-select open/pads → hotspot → choice clear |
| Ассети | aed refs, pad-a/b, bare chest |
| Механіки | image-select, hotspot, choice-select |
| Заглушки | немає розміщення двох електродів як DnD; pair-ref у варіантах |
| Успадковано від СЛР | shell |
| ТЗ | **не відповідає** |
| Статус | **planned** |

## 11 · Бокове положення (`recovery-position`)

| Критерій | Оцінка |
| --- | --- |
| Операції | choice + 3× image-select pose refs |
| Ассети | recovery-* refs, lateral, supine |
| Механіки | choice-select, image-select |
| Заглушки | немає покрокового укладання на сцені |
| Успадковано від СЛР | shell |
| ТЗ | **не відповідає** |
| Статус | **planned** |

## 12 · Травма хребта (`spinal-injury`)

| Критерій | Оцінка |
| --- | --- |
| Операції | choice + image-select still/blanket + choice collar |
| Ассети | supine, standing, sitting, blanket, cone, plug |
| Механіки | choice-select, image-select |
| Заглушки | quiz; немає утримання голови як дії |
| Успадковано від СЛР | shell |
| ТЗ | **не відповідає** |
| Статус | **planned** |

## 13 · Переломи (`fractures-immobilization`)

| Критерій | Оцінка |
| --- | --- |
| Операції | image-select травма/шина/косинка + choice принцип |
| Ассети | casualty-arm, bruise, splint, bandage, gel, shears |
| Механіки | image-select, choice-select |
| Заглушки | немає накладання шини на кінцівку |
| Успадковано від СЛР | shell |
| ТЗ | **не відповідає** |
| Статус | **planned** |

## 14 · Опіки (`burns`)

| Критерій | Оцінка |
| --- | --- |
| Операції | choice cool → image-select dressing → choice blister → image-select blanket |
| Ассети | sterile dressing, skin refs, blanket ref |
| Механіки | choice-select, image-select |
| Заглушки | немає охолодження/пов’язки як сценічних дій |
| Успадковано від СЛР | shell |
| ТЗ | **не відповідає** |
| Статус | **planned** |

## 15 · Електротравма (`electrical-injury`)

| Критерій | Оцінка |
| --- | --- |
| Операції | hazard-detect workshop → image-select isolator → 2× choice |
| Ассети | `scene.electrical-workshop`, isolator, gloves, cable |
| Механіки | hazard-detect, image-select, choice-select |
| Заглушки | координати draft; далі quiz |
| Успадковано від СЛР | shell |
| ТЗ | **частковий каркас сцени**, операції неповні |
| Статус | **planned** |

## 16 · Комплексний іспит (`comprehensive-exam`)

| Критерій | Оцінка |
| --- | --- |
| Операції | hazard warehouse → choice priority → image-select gauze → bag |
| Ассети | `scene.warehouse`, gauze hand, cone, plug, bag, marker |
| Механіки | hazard-detect, choice-select, image-select |
| Заглушки | один короткий кейс, не повноцінний ситуаційний іспит |
| Успадковано від СЛР | shell |
| ТЗ | **не відповідає** (див. `docs/modules/16-comprehensive-exam.md`) |
| Статус | **planned** |

---

## Висновок

| Готових за ТЗ + QA | 0 (до рефакторингу shell) |
| Каркас сценаріїв | 16 файлів у registry |
| Пріоритет | 1) виправити ScenarioRunner/UI · 2) довести **модуль 01** · 3) стоп на узгодження |

Медична верифікація для всіх модулів: **pending-expert / draft**.
