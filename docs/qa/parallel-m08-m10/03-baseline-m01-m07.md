# Baseline M01–M07 snapshot — AGENT Q Phase 1

Дата: 2026-12-15  
Base SHA: `13c932f227d1e010bfd23cade172d9af69e2ee5b`  
`fix(m07): continuous abdominal thrust pump and pack hand cards`  
Джерела: `docs/development-progress.md`, `docs/qa/module-0X/`, coordinator setup, статичний код.  
**Не** є повторним незалежним e2e на цьому ході (R-* = NOT RUN).

## Catalog / acceptance labels (as of base)

| # | id | kind | Catalog status | Acceptance note | Medical |
|---|---|---|---|---|---|
| 01 | scene-assessment | informational | ready | Прийнято (історичний QA) | draft |
| 02 | primary-survey | combined | ready | Прийнято | draft · M02-MED-001 open |
| 03 | emergency-call | informational | ready | Прийнято | draft |
| 04 | external-bleeding | combined | ready | Прийнято · v0.3.2 · `module-04-v03-accept` | draft |
| 05 | tourniquet | combined | ready | Прийнято для демо · v0.3.2 · `module-05-v03` | draft |
| 06 | wound-packing | combined | ready | Прийнято · v0.3.1 · `07f70f3` · `module-06/` | draft |
| 07 | airway-obstruction | combined | ready | **Готовий до приймання** · v0.3.2 · `module-07/` | draft |

Жоден модуль **не** має остаточного READY від Q. Каталожний `ready` ≠ medical verified.

## Shared mechanics in use (regression focus)

| Mechanic | Modules | Risk if M08–M10 touch shared layer |
|---|---|---|
| hotspot | M02, M04, M08, (M10) | Zone hints / coordinate bugs |
| drag-place | M04, M05 | Pad UI changes fork/break TQ |
| hold-pressure / timers | M04, M06 | Timer leaks / leave-page |
| wound-pack | M06 | Unrelated unless shared CSS |
| series-tap / thrust-gesture | M07 | CSS + pointer regressions |
| rhythm | M08 only (embedded) | Extract may refactor runner |

## Known residual risks — M07 thrust (post-base)

Зафіксовано координатором + підтверджено кодом `ThrustGesture.tsx` / scenario:

1. **Continuous pump** (перетин верхньої дуги) увійшов у `13c932f` **без** окремого незалежного browser QA в цьому setup-ході. Untracked скрини `docs/qa/module-07/v032/` у main checkout **не** є доказом у base commit.
2. Прибрано `clearAfterCount: 3` → clearance орієнтовно після `maxCount: 5` — зміна навчальної/контрольної поведінки vs старший QA README (згадує clearAfter 3).
3. Pack PNG `abd-hands-*` ~1.5 MB × 3 — вага / decode на mobile.
4. Видимість threshold arc / zone у control mode vs anti-spoiler — потребує регресії.
5. Медичний статус лишається **draft**; каталог уже `ready` / «Готовий до приймання».

**Q Phase 1:** R-15…R-18 = **NOT RUN**. Не стверджувати PASS thrust.

## Progress doc inconsistency (info)

`development-progress.md` рядок «09–16 planned» застарілий поруч із окремим рядком M08 `in-progress`. На base фактично: M08 in-progress, M09–M16 planned.

## Checkpoint reference

Див. `docs/checkpoint-m01-m06.md` (історична контрольна точка). M07 додано після checkpoint як окреме «Готовий до приймання».

## What Phase 2 must re-smoke (minimum)

1. M04: find wound → pressure → dressing drag.
2. M05: place TQ drag → strap path (exam no zone spoil).
3. M06: pack + assess states without exam spoil.
4. M07: back blows count sync → hands cards → thrust pump clear path + exam no target spoil.
5. Catalog next-module chain M01→…→M07; awards on exam only where applicable.

## Q stance

Author/historical QA READMEs = **орієнтир**, не доказ після merge M08–M10. Будь-який shared diff анулює довіру до старих скринів до повторного прогону.
