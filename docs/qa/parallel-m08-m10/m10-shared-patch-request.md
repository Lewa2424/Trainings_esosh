# M10 shared patch request (AGENT C)

Base: `13c932f` · Branch: `m10-aed` · Worktree: `Trainings-wt/m10-aed`

## Requested shared change (minimal)

**File:** `web/src/runtime/ModuleRunner.tsx`

Route `scenario.id === 'aed'` to local `AedTrainer` before kind-based routing.

```tsx
import { AedTrainer } from '../modules/aed/AedTrainer'
// …
if (scenario.id === 'aed') {
  return <AedTrainer {...props} />
}
```

**Why:** AED needs a multi-pad place flow, device button UI, analysis contact safety, dual device outcomes, and immediate CPR resume without inserting ScenarioRunner «Далі» gates. Implementing this as a new shared `MechanicType` would expand engine types and ScenarioRunner substantially during parallel M08–M10 work.

**Applied in this worktree** for local verification. Coordinator should merge the same one-branch routing (or extract a shared AED mechanic later).

## Intentionally NOT requested now

- Changes to `DragPlace` / `HotspotScene` / rhythm engine
- Changes to M08 `cpr-compressions` scenario or ScenarioRunner rhythm block
- Global CSS / i18n keys outside `m10.*` (uk keys added locally)
- Catalog registry beyond module `aed` status → `in-progress`

## Local adapters until shared extract

| Adapter | Path | Notes |
|---|---|---|
| AED trainer shell | `web/src/modules/aed/AedTrainer.tsx` | Combined info + practice |
| Device panel | `web/src/modules/aed/AedDevicePanel.tsx` | Power / shock overlays |
| Dual pad place | `web/src/modules/aed/AedPadPlace.tsx` | Reuses geometry helpers; not DragPlace rewrite |
| CPR resume fragment | `web/src/modules/aed/AedCompressionFragment.tsx` | Uses `HotspotScene` + `summarizeRhythm`; M08-compatible intervals |

## Follow-up for coordinator

1. After M08 contracts CPR fragment API, replace `AedCompressionFragment` with shared component.
2. Confirm catalog `kind: combined` + `status` for M10 on integration branch.
3. Do not port test stubs into production beyond the ModuleRunner route.
