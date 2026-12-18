# Authoring Contract for Durable Workflow Graph Skills

Use this contract when you are creating a graph-based skill, converting a linear multi-step skill, or auditing and repairing routing failures.

## Authoring Phase Outcome

Every creator phase writes or updates its entry in `<target-skill>/AUTHORING-HANDOFF.md`. The authoring router discovers the record at that exact path. This authoring record is separate from the target skill's runtime handoff contract.

```text
Phase:
Status:
Scope:
Artifacts:
Validation:
Domain state:
UI Evidence:
Next suggested route:
Blockers:
Resume identity:
```

Status is phase-scoped. Keep artifacts and validation separate, use domain state for authoring decisions or unresolved obligations, and omit UI evidence when it is not applicable. The next suggested route is advisory; router re-entry derives the route from current evidence. Resume identity contains only run, revision, attempt, or dependency fields that current artifacts cannot reconstruct reliably.

## Obligation Map

| Obligation | Mandatory | Survives interruption | Evidence artifact | Owner | Audit criterion |
|---|---|---|---|---|---|
|  |  |  |  |  |  |
|  |  |  |  |  |  |

Freshness note:
- Assign freshness checks wherever evidence can change while waiting.

Default decision:
- Use a graph for every multi-step skill.
- Use direct composition only for one atomic, discardable, cheap-to-restart action with no routing, repair, or resume obligation.

Completion criterion:
- Mandatory obligations each include evidence artifact and audit criterion.
- Graph authoring is selected unless the direct-composition exception is proved.

## State and Topology

### State Table

| State ID | Meaning | Scope | Entry guard | Exit guard | Next states |
|---|---|---|---|---|---|
|  |  |  |  |  |  |
|  |  |  |  |  |  |

### Gate Table

| Gate ID | Entry guard | Actor-like gate boundary owner | Internal delegation policy | Reconciliation rule | Outputs | Exit semantics | Durable handoff |
|---|---|---|---|---|---|---|---|
|  |  |  |  |  |  |  |  |
|  |  |  |  |  |  |  |  |

### Graph Layer

| Path | Branch condition | Cycle target | Skip condition | Checkpoint condition |
|---|---|---|---|---|
|  |  |  |  |  |
|  |  |  |  |  |

Completion criterion:
- Every state defines scope, entry guard, exit guard, and next states.
- Every branch/cycle/skip/checkpoint form is represented in Graph Layer or marked N/A.

## Transition Guards and Precedence

| Transition | Evidence condition | Freshness | Scope | Validity | Conflicts | Tie-break rule | Derived route |
|---|---|---|---|---|---|---|---|
|  |  |  |  |  |  |  |  |
|  |  |  |  |  |  |  |  |

Authority table:

| Signal | Priority | Allowed when conditions pass |
|---|---|---|
| Current direct evidence | 1 | evidence is direct and admissible |
| Fresh workflow-native artifacts | 2 | artifact is fresh, valid, and in scope |
| Committed handoff | 3 | handoff is committed and intact |
| Suggested route | 4 | suggestion only |

Completion criterion:
- Every ambiguous set has an explicit precedence path and deterministic tie-break to one route.

## Router Contract

Inputs:
- current evidence,
- active obligations,
- current artifacts,
- committed handoffs,
- terminal flags.

Outputs:
- Exactly one of:
  1) one selected gate,
  2) one terminal route,
  3) one checkpoint route,
  4) one blocked route.

Rules:
- Router names the internal transition contract.
- Decision recomputes on re-entry and cold resume using the authority table.

Completion criterion:
- one output route for each legal state.

## Extension Points

An Open Router declares in `phases/router.md` where a [Decorator Skill](#decorator-skills) may attach. The core router stays the one route authority.

```markdown
## Extension Points

| Point | Fires at | Evidence passed |
|---|---|---|
| `on-question` | <where a gate holds a question that current evidence cannot settle> | <artifacts and handoff fields the point hands on> |
| `on-checkpoint` | <where the router returns a checkpoint route> | <...> |
| `on-terminal` | <where the router returns a terminal route> | <...> |
| `on-<event>` | <optional skill-specific point: the gate and step that fire it> | <...> |
```

- Write the three rows `on-question`, `on-checkpoint` and `on-terminal` first, in this order. A point that never fires has `none` in `Fires at`.
- Add a skill-specific row after them only where a decorator step belongs inside a gate rather than at its edge. Its id is `on-<event>`; `Fires at` names the gate and step. That gate's body fires the point by its id and names what it records when no attachment fills the point.
- `before-gate <gate>` and `after-gate <gate>` exist implicitly for every gate the router selects; the table never lists them.
- `before-gate <gate>` fires after the router selects the gate and before its body runs. `after-gate <gate>` fires after the gate writes its handoff and before the router derives the next route.
- [`graph-json.mjs generate`](#graphjson) copies the rows to `extensionPoints`.

Completion criterion:
- the router has the table with the three named rows first, each skill-specific row after them, and each `Fires at` names router states, gate exits, gate steps, or `none`.

## Decorator Skills

A Decorator Skill is a skill attached by argument that adds gates, guards, and handoff fields only at the Extension Points of the skills it decorates. Without the decorator, each skill keeps its core behaviour.

Package shape:

```text
<decorator-skill>/
├── SKILL.md
├── references/
│   └── <skill>.md
└── phases/
    └── <gate>.md
```

- `SKILL.md` holds bootstrap and attach guidance, the decorated skill list, and the handoff fields the decorator adds. It holds no gate body.
- `references/<skill>.md` is an attachment file: its name is the decorated skill's name, and it holds one `## Attachments` table. A file under `references/` without an `## Attachments` table is shared reference, not an attachment file.
- `phases/<gate>.md` is one decorator gate body with the same parts as a target gate file. The decorator has no `phases/router.md` and no `graph.json`: tools see only core gates.

Attach and resume:

- The user names the decorator after the skill, for example `$delivery-phase $<decorator>`.
- The decorated skill's bootstrap reads `decorators` from the prompt on entry and from its handoff on resume, loads each decorator's `SKILL.md` and then `references/<this skill>.md`, and writes `decorators: <decorator>[, <decorator>]` in its handoff. A named decorator that is not installed stops the run at entry as missing access.

Attachments table:

```markdown
## Attachments

| Point | Target | Adds | Guard | Exit |
|---|---|---|---|---|
| `after-gate` | `<core gate>` | <decorator gate link, guard, or handoff field> | <condition, read after core rows> | <outcomes and where each goes> |
| `on-terminal` | `-` | <...> | <...> | <...> |
```

- `Point` is `on-question`, `on-checkpoint`, `on-terminal`, a skill-specific point that the target's Extension Points table declares, `before-gate`, or `after-gate`.
- `Target` names the core gate for `before-gate` and `after-gate`, and is `-` for the other points. The reserved target `run` replaces `-` in an attachment file whose target has no phase skill or `graph.json`, for example a Scheduled Run; it takes only `on-question`, `on-checkpoint`, or `on-terminal`.
- `Adds` links each added decorator gate as `[<gate>.md](../phases/<gate>.md)`.
- `Exit` lists every outcome of the added step. Each outcome writes the handoff, then re-enters the core router or stops as blocked or checkpoint.

Evaluation:

- Decorator rows are evaluated only at their point, after every applicable core row. A decorator row never takes a route from a core row.
- Rows that match at one point apply in table order.
- A decorator adds gates reachable only from Extension Points, adds guards there, and adds handoff fields. Every core guard holds unchanged: a decorator never removes or weakens a core guard.

Handoff:

- While the run stands in a decorator step, the handoff `gate` names the core gate where the point fired.
- The decorator step writes its own field, `decorator_step: <decorator gate>`, for example `decorator_step: door-scan`.

Completion criterion:
- every attachment file has one `## Attachments` table, and [`graph-json.mjs check-decorator`](#graphjson) exits 0 for the decorator.
- every core guard of each target still holds with the decorator attached.

## Human Steering Terminal

Every graph includes `human_steering_required` as a terminal, non-success
state for actions beyond accepted scope or unresolved human decisions. The gate
records the blocker, evidence, proposed action, and required decision, then stops.
The router keeps returning the terminal until the user authorizes continuation.

## Gate Contract

For each gate define:

- Entry guard.
- Actor-like gate boundary and bounded ownership.
- Optional internal delegation.
- Reconciliation plan for delegated work.
- Output artifacts and validation.
- Exit semantics in workflow-owned vocabulary.
- Durable handoff.

Use this category shape for each produced target handoff:

```text
Phase:
Status:
Scope:
Artifacts:
Validation:
Domain state:
UI Evidence:
Next suggested route:
Blockers:
Resume identity:
```

Status remains phase-scoped, while the domain-state label uses workflow-specific vocabulary; for example, a delivery workflow may use `Review/debug/docs state`. UI evidence is optional. Resume identity includes only run, revision, attempt, or dependency fields required for reliable resume.

Across the graph, exit semantics coverage must include applicable operational outcomes:
- successful completion,
- blockers,
- intentional skip or no-op,
- human checkpoint.

The [human steering terminal](#human-steering-terminal) is distinct from a
planned human checkpoint.

Completion criterion:
- across the graph, coverage includes applicable completion, blocker, skip-or-no-op, and human-checkpoint meanings.
- each gate lists only outcomes it can emit.
- each actor-like gate boundary owns only its bounded work, and every exit writes a durable handoff.

## Durable Handoff Questions

Ask only for state that the router cannot infer from current evidence:

- Which gate-local facts cannot be reconstructed from current artifacts?
- Which uncertainty blocks deterministic continuation?
- What exact evidence is missing to choose a safe next route?
- What minimum preserved state is needed for a reliable resume?

Optional note:
- A route suggestion may be attached but remains optional and lowest authority.

Completion criterion:
- each selected question is workflow-specific and captures state current evidence cannot infer.

## Route Matrix (ten scenarios)

| Scenario | Predicted route (record first) | Derived route (apply contracts) | Match | Repair if mismatch |
|---|---|---|---|---|
| Baseline path |  |  |  |  |
| Branch path |  |  |  |  |
| Repair cycle |  |  |  |  |
| Human checkpoint |  |  |  |  |
| Human steering terminal |  |  |  |  |
| Cold resume |  |  |  |  |
| Stale, out-of-scope, or invalid artifact |  |  |  |  |
| Contradictory suggested route loses to evidence |  |  |  |  |
| Nested executor substitution with an actor-like gate boundary |  |  |  |  |
| Premature completion rejected by terminal guard |  |  |  |  |
| Decorated run keeps every core guard (when the target declares Extension Points) |  |  |  |  |

Completion criterion:
- all ten rows are filled with stale, out-of-scope, and invalid as subcases; a target that declares Extension Points also fills the decorated-run row.
- the human-steering row proves the terminal and resumption conditions defined
  in [Human Steering Terminal](#human-steering-terminal); the planned human-checkpoint row remains distinct.
- repairs are present only when match is No.

## graph.json

Every graph-based skill ships `<target-skill>/graph.json`, the machine-readable route graph. Tools, such as a run panel, read this file and never parse `phases/router.md`. [`scripts/graph-json.mjs`](../scripts/graph-json.mjs) in this skill produces and checks it; edit the router and gates, then regenerate.

- `node scripts/graph-json.mjs generate <target-skill>` writes the file from `phases/router.md` and the gate files.
- `node scripts/graph-json.mjs check <skill-dir...>` exits 1 and names each drifted gate, outcome, edge, or Extension Point. It skips a folder without `phases/router.md`.
- `node scripts/graph-json.mjs check-decorator <decorator-dir>` exits 1 and names each [Attachments](#decorator-skills) row whose point or gate the target's `graph.json` does not have. It accepts the reserved target `run` with no graph and skips `references/` files without an `## Attachments` table. It finds the target skill by name under the nearest folder above the decorator named `skills` (else the decorator's parent folder): the shallowest folder with that name and a `graph.json`.

Shape, `schemaVersion` 1:

- `gates`: one entry per file in `phases/` except `router.md`, sorted by `id` (file name without `.md`), with `file`, `title` (first `#` heading), `inputs` (items of the `Inputs` section), and `outputs` (items of the first `Declared Exits`, `Exit`, `Output`, `Output Contract`, `Completion State`, or `Completion` section). Items are the top-level list items, else the paragraphs.
- `outcomes`: each non-gate route that the router writes as `terminal`, `blocked`, or `checkpoint` followed by a backticked id, with that word as its `kind`.
- `extensionPoints`: one `{ "id", "firesAt" }` per row of the router's [Extension Points](#extension-points) table, in table order, with `firesAt` the `Fires at` text. Present only when the router has the table.
- `edges`: one `{ "from": "router", "to", "when" }` per route in a router block (list item, table row, or paragraph), in router order. `when` is the block text; for a table row, only the cells that name no route and hold no priority number. Every gate exit re-enters the router, so the file has no gate-to-router edges.

Write each route so the parser sees it: link a selected gate as `[gate.md](gate.md)`, and write a non-gate route as `terminal`, `blocked`, or `checkpoint` followed by its backticked id.

Completion criterion:
- `check` exits 0 for the target skill after the last router or gate edit.

## Final Audit

- All mandatory obligations map to states and gates.
- Router and gates are deterministic under the authority table.
- The router declares its [Extension Points](#extension-points); a Decorator Skill meets the [Decorator Skills](#decorator-skills) contract.
- Cold resume derives from current evidence, workflow-native artifacts, and committed handoffs.
- Every exit commits a durable handoff.
- `human_steering_required` records the outcome and preserves the
  [terminal and resumption conditions](#human-steering-terminal).
- Terminal guard accounts for every mandatory obligation.
- The skill-protocol boundary is the set of written contracts and durable evidence.
- Markdown cannot enforce exclusive writers, execution ordering, or atomic persistence; require an external runtime only when one of those guarantees is a correctness requirement.
- Progressive-disclosure context-load trace shows bootstrap/router and the single selected gate only.

Completion criterion:
- all decisions required for safe route reconstruction and resume are resolved.
