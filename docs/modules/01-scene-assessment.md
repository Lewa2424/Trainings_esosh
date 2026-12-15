# Модуль 01 — Оцінка місця події

Статус каталогу: **ready** (demo QA 2026-12-15)  
Медицина: **draft** · координати небезпек: **draft**

Сценарій: `scene-assessment` · скріншоти: `docs/qa/module-01/`

## Операції

1. **hazard-detect** на `scene.road-accident` — знайти ≥3 небезпеки, підтвердити огляд.
2. **image-select** ЗІЗ на тлі сцени — рукавички.
3. **choice-select** рішення про наближення на тлі сцени — спочатку безпека місця.

## UI

`scenario.ui`: preview ДТП/ЗІЗ, `showHazardMetrics`, без rhythm-метрик.

## Обмеження

Не drag-and-drop об’єктів; hotspot-координати потребують подальшого visual QA.
