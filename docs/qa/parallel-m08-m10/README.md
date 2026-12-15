# QA · Parallel M08–M10 — AGENT Q

| Поле | Значення |
|---|---|
| Роль | AGENT Q — незалежний QA |
| Фаза | **1 (baseline / матриця)** — активна |
| Фази 2–3 | **не розпочаті** · очікується merge A/B/C координатором |
| Base SHA | `13c932f227d1e010bfd23cade172d9af69e2ee5b` |
| Branch / worktree | `qa-m08-m10` · `e:\Programming\Trainings-wt\qa-m08-m10` |
| Dev port | **5183** |
| Медичний статус | **draft** (усі модулі) |
| READY | **заборонено** · максимум після Phase 2/3: «Готовий до приймання» |

## Принцип

Звіти агентів A/B/C **не** є доказом. PASS лише за незалежним відтворенням на інтегрованому commit.

## Deliverables Phase 1

| Файл | Призначення |
|---|---|
| [00-coordinator-setup.md](./00-coordinator-setup.md) | Копія setup / контракт Rhythm |
| [01-check-matrix.md](./01-check-matrix.md) | Матриця PASS/FAIL/NOT RUN (усі вимоги 01/02/03 + 05) |
| [02-integration-risks.md](./02-integration-risks.md) | Ризики спільних компонентів |
| [03-baseline-m01-m07.md](./03-baseline-m01-m07.md) | Snapshot M01–M07 + residual M07 thrust |
| [tests/](./tests/) | Ізольовані скелети тестів (без змін product code) |

## Phase status

| Phase | Статус |
|---|---|
| 1 · matrix / baseline / skeletons | **DONE (docs)** · browser baseline optional |
| 2 · unified commit e2e + visual | **WAITING** coordinator merge A→B→C |
| 3 · defect table + retest | **WAITING** Phase 2 |

## Coverage (Phase 1 matrix)

| Total | PASS | FAIL | NOT RUN |
|---:|---:|---:|---:|
| **186** | **7** | **38** | **141** |

Деталі: `01-check-matrix.md`. FAIL = baseline gaps на `13c932f`, не вердикт після merge авторів.

Skeleton runner (окремо): `PASS=16` · `NOT RUN=28` Phase2 stubs · commit `4628159`.

## Не робити зараз

- Не редагувати product-файли агентів A/B/C.
- Не оголошувати integrated QA.
- Не merge / push.
- Не READY.
