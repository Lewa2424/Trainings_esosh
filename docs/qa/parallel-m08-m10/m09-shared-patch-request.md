# M09 → coordinator: shared patch request

**Branch:** `m09-cpr-cycle`  
**Author:** Agent B  
**Date:** 2026-12-15  
**Base:** `13c932f`

## Problem

Rhythm / compressions still live inside `ScenarioRunner` (`handleRhythmTap` / `finishRhythm`). M09 needs:

1. Count-targeted compressions (stop at **30**, not only `durationMs`).
2. Immediate phase switch compressions → breaths → compressions **without** «Далі».
3. Reuse of the same compression contract in M10 resume.

A second rhythm engine was **not** created. M09 uses a **local non-portable adapter**.

## Local adapter (keep out of portable diff where possible)

| Item | Path | Notes |
|---|---|---|
| Module route | `web/src/runtime/ModuleRunner.tsx` | `if (scenario.id === 'rescue-breaths-cpr-cycle')` → `M09ModuleRunner` |
| M09 UI | `web/src/modules/m09/*` | VentilationHold, CprCycleTrainer, CompressionBoard |
| CompressionBoard | `…/CompressionBoard.tsx` | Emulates proposed `CompressionSessionEvent`; marked NON-PORTABLE |
| Progress key | `esosh.progress.v1-m09` | Isolation for parallel QA |
| Scoped CSS | `modules/m09/m09.css` | Not merged into `trainer.css` |

## Requested shared changes (coordinator-owned)

### 1. Extract `CompressionRhythm` (or hook)

Move rhythm logic from `ScenarioRunner` into `web/src/mechanics/CompressionRhythm.tsx` matching:

```ts
export interface CompressionSessionConfig {
  sceneAssetId: string
  requireRegionId: string
  regions: SceneHotspot[]
  targetPressCount?: number
  durationMs?: number
  targetBpm: [number, number]
  goodIntervalMs: [number, number]
  minAccuracy: number
  minRhythmRatio: number
  trainMode: boolean
  showRateFeedback: boolean
}

export type CompressionSessionEvent =
  | { type: 'press'; ok: boolean; at: number; intervalMs?: number; goodInterval?: boolean }
  | { type: 'pause'; at: number }
  | { type: 'reset' }
  | { type: 'complete'; metrics: CompressionSessionMetrics; passed: boolean }
```

Requirements: primary pointer only; ignore key-repeat; dedupe touch+click; survive blur; resettable; optional `targetPressCount`.

### 2. Extend `RhythmStep` (optional)

Add `targetPressCount?: number` so M08 timed drill and M09 count drill share one step type.

### 3. Optional mechanic `cpr-cycle` **or** keep M09 runner

Prefer: after extract, M09 `CompressionBoard` becomes a thin re-export of shared `CompressionRhythm`.  
`ModuleRunner` id-special case can remain until a first-class `cpr-cycle` mechanic exists — then remove the adapter route.

### 4. Catalog / registry at integration

- `first-aid-course.ts`: M09 `status` → after QA «Готовий до приймання» (not READY).
- Do not bump M08/M10 statuses from this branch.

## What NOT to copy from this branch into shared blindly

- Duplicate rhythm interval math if extract already lands from Agent A.
- `m09.css` wholesale into `trainer.css` without review.
- Progress key suffix unless product wants per-module storage.

## Integration order note

Final M09 browser QA against **real** M08 `CompressionRhythm` must happen on the unified commit after coordinator merge. Local adapter proves UI + ventilation + cycle sequencing only.
