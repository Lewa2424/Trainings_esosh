# Упаковка тренінгів для переносу на ESOSH

Універсальний механізм: `scripts/pack-training.mjs`.

## Швидкий старт

```bash
node scripts/pack-training.mjs --id first-aid --version 1.0.0 --base ./
```

Результат: `exports/first-aid-v1.0.0.zip`.

## Параметри

| Прапорець | За замовчуванням | Призначення |
|---|---|---|
| `--id` | `first-aid` | Ідентифікатор тренінгу → `VITE_TRAINING_ID`, ключ прогресу |
| `--version` | `1.0.0` | Версія в імені архіву та `manifest.json` |
| `--base` | `./` | Vite `base` для вкладеної директорії на сайті |

## Що всередині ZIP

- production-збірка (`index.html`, `assets/…`)
- `manifest.json` — метадані
- `INSTALL.md` — коротка інструкція підключення

## Ізоляція прогресу

`localStorage` ключ: `esosh.progress.v1.<trainingId>`  
(див. `web/src/progress/localStore.ts`).

## Наступні тренінги

Ті самі прапорці з новим `--id` / `--version`. Медичний зміст і сценарії не змінюються скриптом упаковки.
