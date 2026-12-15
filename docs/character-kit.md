# Character Kit — єдина навчальна модель постраждалого

Статус: **v0.1.0 draft** (попередні ассети, можлива заміна без зміни движка)

## Джерело

| Файл | Роль |
|---|---|
| `ESOSH_assets_for_Cursor.zip` | архів чистих PNG |
| `ESOSH_Character_Kit_preview.png` | огляд набору |
| `web/public/assets/character/v0.1/` | робочі ассети додатку |
| `web/public/assets/character/manifest.json` | версіонований маніфест движка |
| `web/public/assets/character/v0.1/asset-index.json` | індекс з архіву |

Попередні нарізки з підписами/рамками **не використовувати**.

## Ідентифікатори (збігаються з asset-index)

| ID | Розмір | Примітка |
|---|---|---|
| `standing` | 207×642 | канон, прозорий фон |
| `supine-side` | 407×82 | **бічний** ракурс, не вид зверху |
| `lateral` | 421×117 | стабільне бокове |
| `chest-closeup` | 263×140 | сцена hotspot/rhythm |
| `hands-a` | 176×103 | варіант вибору |
| `hands-b` | 176×103 | варіант вибору |
| `hands-c` | 176×103 | варіант вибору |

## Hotspot (chest-closeup)

Нормалізовані координати (однакові для desktop/mobile):

- якір `sternumLowerHalf`: `{ x: 0.5, y: 0.58 }`
- зона `compressionZone`: ellipse `cx=0.5 cy=0.58 rx=0.1 ry=0.16`
- rhythm допуск трохи ширший: `rx=0.12 ry=0.18`

Правильність відповідей **лише** зі сценарію (`correctOptionId`, `correctRegionIds`), не з графіки.

## Обмеження kit README

- B і C візуально близькі — потрібна переробка арта
- медична верифікація ще не виконана
- статус усіх зображень: draft
