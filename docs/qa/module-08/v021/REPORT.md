# M08 graphic revision QA — v0.2.1

**Branch:** `integrate/m08-m10`  
**Date:** 2026-12-15  
**Viewport primary:** 1366×768

## Changes verified

| Stage | Expected | Result |
|---|---|---|
| Info | no torso hero | PASS (`01-info.png`) |
| Briefing train | single `supine-side` | PASS — no oval SVG, no dual preview |
| Briefing exam | same, no correct-hands spoiler | PASS — only `supine-side` |
| Hand position | no geometric human; no M07 | PASS — text choice-select (kit a/b/c not distinct) |
| Zone | `chest-closeup` | PASS |
| Rhythm | `hands-a` + press cue | PASS — presses register; scale pulse on frame |
| Completion | results panel | not fully re-run to award in this pass |

## Asset audit

| Asset | Verdict |
|---|---|
| `supine-side.png` | Use for briefing |
| `chest-closeup.png` | Use for zone; low-res backlog |
| `hands-a/b/c.png` | Real CPR photos but near-identical poses — **not** three teaching options |
| `m08-hands-*.svg` | Removed from kit/scenario (files may remain on disk; unused) |
| M07 abd-hands | Not used |

## Backlog

See `docs/asset-backlog.md` items **M08-HAND-01…03**.

## Not verified

- Full 30-press series / exam award path after this revision
- Mobile 390 / tablet 768 visual matrix for every frame
- Physical touch
