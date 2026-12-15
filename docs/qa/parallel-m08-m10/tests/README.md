# Isolated QA test skeletons (Phase 1)

**Branch-only.** Не змінюють product behavior. Не замінюють Phase 2 browser QA.

## Run (Phase 1)

```bash
cd e:\Programming\Trainings-wt\qa-m08-m10
node docs/qa/parallel-m08-m10/tests/run-phase1-skeletons.mjs
```

Очікування: exit 0 на base `13c932f` для **статичних** перевірок scaffold/registry.  
Тести з префіксом `PHASE2_` — skip / report NOT RUN.

## Files

| File | Role |
|---|---|
| `run-phase1-skeletons.mjs` | Runner |
| `baseline-scaffold-static.mjs` | Registry/course/scenario mechanic inventory |
| `rhythm-contract-unit.mjs` | Pure mirror of `summarizeRhythm` expectations |
| `phase2-browser.stubs.mjs` | Documented stubs — do not claim pass |

## Rules

- Не імпортувати/патчити `web/src/**` product для «швидкого PASS».
- Browser stubs запускати лише після unified commit + порт 5183.
- Авторські звіти не підставляти як assert.
