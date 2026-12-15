# Coordinator setup — M08–M10 parallel

Base commit: `13c932f` (post-M07).

| Agent | Branch | Worktree | Port |
|---|---|---|---|
| A M08 | `m08-cpr` | `Trainings-wt/m08-cpr` | 5180 |
| B M09 | `m09-breaths` | `Trainings-wt/m09-breaths` | 5181 |
| C M10 | `m10-aed` | `Trainings-wt/m10-aed` | 5182 |
| Q QA | `qa-m08-m10` | (as assigned) | — |

Shared runtime patches: only via written request + coordinator apply.
Agent C request: `m10-shared-patch-request.md`.
