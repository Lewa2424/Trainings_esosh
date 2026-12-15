# M08 → coordinator: minimal shared patch proposal

Branch / worktree: `m08-chest-compressions`  
Base: `13c932f`  
Author agent: A (M08)  
Status: **applied in M08 worktree for local QA**; coordinator must re-apply / merge carefully onto integration.

Medical status remains **draft**. Do not mark READY.

## Actual Rhythm / CPR API found (base)

Rhythm was **embedded** in `ScenarioRunner` (`handleRhythmTap` / `finishRhythm`) + `HotspotScene`, type `RhythmStep`, summary `summarizeRhythm()`.

| Piece | Location | Notes |
|---|---|---|
| Step type | `engine/types.ts` → `RhythmStep` | `durationMs`, `targetBpm`, `goodIntervalMs`, `minAccuracy`, `minRhythmRatio` |
| Events | `AssessmentEvent` `type: 'rhythm-tap'` | `meta.goodInterval`, x/y |
| Scoring | `engine/scoring.ts` → `summarizeRhythm` | presses, accuracy, rhythmRatio, avgBpm |
| UI flag | `scenario.ui.showRhythmMetrics` | rate / count / meter |
| Pass | accuracy ∧ rhythmRatio ∧ avgBpm ∈ band | single tap previously yielded fake `presses*4` bpm |

**Gaps vs 01_M08:** no press-count target, weak double-event guard, no blur pause, no reusable React session for M09/M10, hands kit not distinct.

## What Agent A changed in shared files (minimal)

| File | Change | Why |
|---|---|---|
| `engine/types.ts` | `targetPressCount?`, `minPresses?` on `RhythmStep` | 30-press drills; M09 cycle fragments |
| `engine/scoring.ts` | Fix single-tap avgBpm→0; expose `goodIntervals` / `totalIntervals` | Honest rate; stable rhythm share |
| `runtime/ScenarioRunner.tsx` | Debounce, blur/visibility pause, count-based progress, train-only rate tone, CPR result note | 01_M08 requirements |
| `mechanics/compressionRhythmLogic.ts` | **New** pure helpers | Single source for pass/debounce/BPM |
| `mechanics/CompressionRhythm.tsx` | **New** reusable session component | M09/M10 embed without second engine |
| `assets/characterKit.ts` | `m08-hands-*` ids | Unique M08 schematics |
| `content/i18n/uk.ts` | M08 keys only (+ `metric.remaining`) | Intro / feedback |
| `content/course/first-aid-course.ts` | M08 `kind: 'combined'`, summary text | Match scenario shell |
| `ui/trainer.css` | Tiny completion note + compression-rhythm chrome | Non-spoiling UI |

## Proposed public contract for M09 / M10

```ts
import {
  CompressionRhythm,
  type CompressionSessionConfig,
  type CompressionSessionEvent,
} from '../mechanics/CompressionRhythm'

// CompressionSessionConfig:
//   sceneAssetId, requireRegionId, regions,
//   targetPressCount?, durationMs?,
//   targetBpm, goodIntervalMs, minAccuracy, minRhythmRatio, minPresses?,
//   trainMode, showRateFeedback, debounceMs?

// Events: press | pause | resume | reset | complete{ metrics, passed }
// Metrics: presses, accuracy, rhythmRatio, avgBpm, goodIntervals, totalIntervals
// Guarantees: primary-pointer path via HotspotScene; debounce; blur pause; no depth/cm scores
```

**Adapter until integration:** M09/M10 may import `CompressionRhythm` + logic after this patch lands on integration, or keep a stub emitting the same `CompressionSessionEvent` shape.

## Coordinator merge notes

1. Prefer integrating **M08 first** so B/C drop stubs.
2. Do not duplicate a second rhythm engine in M09/M10.
3. `ScenarioRunner` still owns `mechanic: 'rhythm'` wiring; `CompressionRhythm` is the extract for embedded fragments (cycle / AED resume).
4. Catalog status bump to «Готовий до приймання» only after independent QA — leave `in-progress` for now.
5. Conflict risk: `ScenarioRunner.tsx`, `types.ts`, `scoring.ts`, `uk.ts`, `trainer.css`, `characterKit.ts`, `first-aid-course.ts`.

## Out of scope / not requested here

- M09 ventilation / 30:2 orchestration
- M10 AED device UI
- Global redesign of hotspot geometry helper
- Push / merge / READY
