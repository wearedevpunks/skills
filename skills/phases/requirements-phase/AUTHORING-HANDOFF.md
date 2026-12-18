# Requirements Phase Graph Authoring Handoff

This is the graph-authoring record for the `write-graph-based-skills` Convert
run on `requirements-phase` (Linear COL-5247). It is separate from the runtime
[Requirements Handoff](phases/router.md#requirements-handoff).

Authority: the skills spec that asks for AFK requirements runs (OUT-005,
AC-014; ARC-004, FLOW-003-STEP-007) and its grill (Q9, Q27). Source of the
conversion: the linear `SKILL.md` at commit `78c587b63f`.

## Router Selections

Phase: router

Status: complete

Scope: Recompute the authoring route on every re-entry of this Convert run.

Artifacts: the target `SKILL.md`, flat `phases/`, `graph.json`, and this record.

Validation and selections, in order:

1. First entry: `SKILL.md` held a linear nine-step workflow; no `phases/`, no
   authoring record. Selected `qualify.md`.
2. Obligation map complete; no state model. Selected `model-state.md`.
3. State model complete; no authority or tie-break. Selected `define-authority.md`.
4. Authority complete; root still executable. Selected `write-router.md`.
5. Router written; six gate files missing. Selected `write-phases.md`.
6. Gates written; runtime handoff named but not specified. Selected `define-handoffs.md`.
7. Handoff specified; disclosure unverified. Selected `verify-disclosure.md`.
8. Disclosure passes; route matrix absent. Selected `test-routes.md`.
9. Route matrix complete, no mismatch. Selected `audit.md`.

Domain state: no overlap needed a tie-break beyond earliest-missing order.

Next suggested route: none (audit complete)

Blockers: none

Resume identity: none

## Qualify Outcome

Phase: qualify

Status: complete

Scope: Bound the conversion and keep every behaviour of the linear skill.

Artifacts: the obligation map below. `Source` names the linear section or step.

| Obligation | Source | Mandatory | Survives interruption | Evidence artifact | Owner | Audit criterion |
|---|---|---|---|---|---|---|
| O1 Explicit-only invocation | frontmatter, `agents/openai.yaml` | yes | yes | frontmatter | `SKILL.md` | `disable-model-invocation: true` unchanged |
| O2 Only orchestration route of the five-skill chain; lanes meet at joins that wait only for the identity they bind | intro | yes | yes | `SKILL.md` intro | `SKILL.md` | text kept |
| O3 Direct, plan-only and Finder-context inputs; no implicit Fog, Finder or Grilling provider item; context loader is an input adapter | Inputs | yes | yes | `SKILL.md` § Inputs (anchor kept for `delivery-phase/phases/spec.md`) | router row 2 | each contract kept; plan-only skips `grill`, `compile`, `spec-join` |
| O4 Entry complete only when scope is bounded or context graph resolves exactly | step 1 | yes | yes | router row 2 | router | blocked `requirements_input_unclear` |
| O5 Inside Delivery: AFK to every child, Autonomous Decisions, missing boundary rule, only missing access stops | Inside Delivery | yes | yes | `SKILL.md` § Inside Delivery | every gate | text kept; "step 8" now `plan-join` |
| O6 Orchestrated Track: `grill closed` line with identities; one line per stop; state changes only | Orchestrated Track | yes | yes | `SKILL.md` § Orchestrated Track | `result`, router outputs | text kept; "step 9" now `result` |
| O7 Read grill status before log; summarize five branch kinds; start grill when no status | step 2 | yes | yes | grill status and log | `grill` | step 1 of `grill` |
| O8 Interview through `requirements-grill`, HITL standalone, AFK inside delivery; research is evidence | step 3 | yes | yes | grill status | `grill` | steps 3–4 of `grill` |
| O9 Compile wave on confirmation: three lanes at once from the same status and log; architecture lane here, spec and discovery lanes in subagents; inline fallback | step 4 | yes | yes | lane outputs | `compile` | step 1 of `compile` verbatim |
| O10 `architecture-not-ready` discards the draft and returns gaps; decisions to the grill; missing destination returns `hi ensure` guidance now | step 4 | yes | yes | `returned_gaps`, blocker | `compile` | step 3 of `compile` |
| O11 Spec join with exact architecture, draft and sources; codes, traceability, enriched architecture before final identity; no new design; anchors kept; order for every delivery | step 5 | yes | yes | retained pair | `spec-join` | steps 1–2 verbatim |
| O12 Verify both URLs and enriched reference; push or retain spec commit before `write-backlog`; atomic `spec-not-ready` | step 6 | yes | yes | `spec-written` | `spec-join` | step 3, exit `spec_not_ready` |
| O13 Projection wave: backlog lane subagent with its full rules; plan lane here, pre-graph steps while backlog runs | step 7 | yes | yes | Write Backlog result | `projection` | step 1 verbatim |
| O14 Plan join: written resumes, no provider `planning-only`, blocked stops with delta; retain and verify `PLAN.md` | step 8 | yes | yes | retained plan | `plan-join` | steps 1–2 verbatim |
| O15 One stable Requirements result ready for `delivery-phase` | step 9 | yes | yes | result | `result` | step 1 verbatim |
| O16 Every user message through `$wait-what` | trailing rule | yes | no | `SKILL.md` § Messages | every gate | text kept |
| O17 Boundary and cardinality rules | Boundary | yes | yes | `SKILL.md` § Boundary | `SKILL.md` | text kept |
| O18 Six gates, Extension Points, handoff, `graph.json` | AC-014 | yes | yes | router, `graph.json`, handoff | router | `check` prints `ok` |
| O19 `human_steering_required` terminal | contract | yes | yes | handoff | router row 1, `grill` | reachable and distinct from the checkpoint |

Survivor artifacts: grill status and log, retained architecture, spec draft,
discovery report, retained spec, Write Backlog result with provider readback,
retained plan, Requirements Handoff (standalone).

Validation: every linear section and step maps to one row. The workflow has
six interacting gates, one checkpoint and one repair cycle; direct
composition does not apply. Graph authoring selected.

Next suggested route: `model-state.md`

Blockers: none

Resume identity: none

## Model State Outcome

Phase: model-state

Status: complete

Scope: Define states, gates and graph topology.

### State Table

| State ID | Meaning | Scope | Entry guard | Exit guard | Next states |
|---|---|---|---|---|---|
| input_unclear | No input contract applies | request | router row 2 | input resolves | grill_due, projection_due |
| grill_due | Grill open, unconfirmed, or a decision gap returned | grill topic | router row 5 | closed and confirmed | grill_pending_reply, compile_due, human_steering_required |
| grill_pending_reply | Grill waits for the user | grill topic | `grill` checkpoint exit | reply present | grill_due |
| compile_due | Closed grill; lane output missing or stale | grill identities | router row 6 | lanes returned | spec_join_due, grill_due, compile_blocked |
| spec_join_due | `architecture-written` with draft and discovery | spec folder | router row 7 | `spec-written` | projection_due, spec_blocked |
| projection_due | `spec-written` or plan-only pair; lanes not returned | spec identity | router row 8 | lanes returned | plan_join_due |
| plan_join_due | Lanes returned; no verified plan | spec identity | router row 9 | plan verified | result_due, backlog_blocked |
| result_due | Verified plan; no result | identities | router row 10 | result returned | requirements_complete |
| requirements_complete | Result returned | identities | router row 11 | new input | grill_due, projection_due |
| compile_blocked, spec_blocked, backlog_blocked | Blocked gate exit | gate | gate exit | resolving evidence | the gate that blocked |
| human_steering_required | Decision outside bounds | goal | handoff outcome | user direction | grill_due |

### Gate Table

| Gate ID | Entry guard | Owner | Delegation | Reconciliation | Outputs | Exit semantics | Durable handoff |
|---|---|---|---|---|---|---|---|
| grill | row 5 | decision closure | `requirements-grill` | status and log | closed status | `grill_closed`, checkpoint, steering | handoff; grill status |
| compile | row 6 | lane scheduling | `create-architecture` here; `create-spec` draft and `planning-discovery` (+ `write-backlog` step 1) in subagents | wait for every lane; discard draft on not-ready | architecture, draft, report | `lanes_returned`, `decisions_returned`, `architecture_not_ready` | handoff; retained architecture |
| spec-join | row 7 | join order | `create-spec` | compiler verifies URLs | retained pair | `spec_written`, `spec_not_ready` | handoff; retained pair |
| projection | row 8 | lane scheduling | `write-backlog` subagent; `create-plan` here | wait for both lanes | Write Backlog result, plan lane at graph | `lanes_returned` | handoff; provider readback |
| plan-join | row 9 | route on Write Backlog result | `create-plan` | blob verification | retained plan | `plan_retained`, `backlog_blocked` | handoff; retained plan |
| result | row 10 | the result | none | none | Requirements result | `requirements_complete` | handoff |

### Graph Layer

| Path | Branch condition | Cycle target | Skip condition | Checkpoint condition |
|---|---|---|---|---|
| grill → compile → spec-join → projection → plan-join → result | none | none | none | grill waits for the user |
| plan-only → projection → plan-join → result | plan-only input | none | skips grill, compile, spec-join; backlog lane does not start | none |
| compile → grill | `decisions_returned` | grill | none | none |
| no provider | provider absent | none | backlog lane and destination proof do not start | none |
| blocked stop | blocked exit | the blocked gate on new evidence | none | none |

Validation: every state has guards and next states; every obligation O7–O15
maps to one gate.

Next suggested route: `define-authority.md`

Blockers: none

## Define Authority Outcome

Phase: define-authority

Status: complete

Artifacts: router § Authority and § Route Precedence.

| Transition | Evidence condition | Freshness | Scope | Validity | Conflicts | Tie-break rule | Derived route |
|---|---|---|---|---|---|---|---|
| → steering | handoff `human_steering_required` | unresolved | goal | committed | any later row | row 1 first | terminal |
| → blocked recorded | blocked exit, no new evidence | current | gate | committed | gate rows | row 3 before gate rows | blocked |
| → grill | grill open or gap | status current | topic | status valid | compile row | row 5 before 6 | `grill` |
| → compile | lane missing or stale | sources changed | grill identities | files exist | spec-join | missing lane wins (row 6 before 7) | `compile` |
| → projection | `spec-written` | pair current | spec identity | URLs resolve | plan-join | row 8 before 9 | `projection` |
| → result | plan verified | plan current | identities | URL resolves | terminal | row 10 before 11 | `result` |

Authority order: current direct evidence, fresh workflow-native artifacts,
committed handoff, `next_action` suggestion. Same-authority conflicts resolve
by the first matching precedence row.

Next suggested route: `write-router.md`

Blockers: none

## Write Router Outcome

Phase: write-router

Status: complete

Artifacts: `SKILL.md` (bootstrap, inputs, modes, messages, boundary; no gate
body), `phases/router.md` (eleven rows, outputs, Extension Points,
Requirements Handoff).

Validation: every legal state maps to one row; every gate link is flat; the
Extension Points table has `on-question`, `on-checkpoint`, `on-terminal` in
order; `on-terminal` fires at the `result` exit. The decorator bootstrap step
and the OnQuestion section are out of scope (COL-5259, COL-5255).

Next suggested route: `write-phases.md`

Blockers: none

## Write Phases Outcome

Phase: write-phases

Status: complete

Artifacts: `phases/grill.md`, `compile.md`, `spec-join.md`, `projection.md`,
`plan-join.md`, `result.md`.

Validation: each gate has entry guard, inputs, boundary, bounded action,
invariants, completion evidence, declared exits, durable handoff, and stop
or re-entry. Lane text of linear steps 4–9 moved verbatim.

Next suggested route: `define-handoffs.md`

Blockers: none

## Define Handoffs Outcome

Phase: define-handoffs

Status: complete

Artifacts: router § Requirements Handoff.

Validation:

- Storage: `.devpunks/delivery/<goal>/handoff.md`; `<goal>` is the briefed
  goal, else the grill topic. One file per goal is the latest handoff.
- Fields `gate`, `phase`, `outcome`, `blocker` keep the Delivery Handoff
  meaning; skill-state readers parse them unchanged.
- Every gate exit writes it when standalone. Inside delivery the delivery
  parent owns the file, so gates write none and their artifacts are the
  durable outcome; a lost draft or discovery report re-runs its lane.
- Irreducible state: `input`, `returned_gaps`, lane output pointers,
  `autonomous_decisions`.

Next suggested route: `verify-disclosure.md`

Blockers: none

## Verify Disclosure Outcome

Phase: verify-disclosure

Status: complete

Validation: load trace is `SKILL.md` → `phases/router.md` → one gate. Gates
link only `router.md` and `SKILL.md` sections; no gate links a sibling gate.
External anchors kept: `SKILL.md#inputs`, `#inside-delivery`,
`#orchestrated-track`.

Next suggested route: `test-routes.md`

Blockers: none

## Test Routes Outcome

Phase: test-routes

Status: complete

| Scenario | Predicted route (record first) | Derived route (apply contracts) | Match | Repair if mismatch |
|---|---|---|---|---|
| Baseline path: direct input, no grill status | `grill` → `compile` → `spec-join` → `projection` → `plan-join` → `result` → terminal `requirements_complete` | rows 5, 6, 7, 8, 9, 10, 11 in turn | Yes | |
| Branch path: plan-only input with current pair and Write Backlog result, stale `PLAN.md` | `projection` (plan lane only) → `plan-join` → `result` | row 5 skipped (plan-only), row 6 skipped (`spec-written` holds), row 8 | Yes | |
| Repair cycle: `create-architecture` returns `architecture-not-ready` with an open decision | `compile` exit `decisions_returned` → `grill` → `compile` | row 5 (`returned_gaps`) then row 6 | Yes | |
| Human checkpoint: standalone grill waits on round answers | checkpoint `grill_reply_required`; reply → `grill` | row 4, then row 5 on reply | Yes | |
| Human steering terminal: grill exits `human_steering_required` | terminal until the user resolves the decision, then `grill` | row 1 holds; user direction clears it, row 5 | Yes | |
| Cold resume after compaction during `projection` (standalone) | `projection` re-entered for missing lane returns | handoff `phase: spec-join`; `spec-written` holds; no Write Backlog result → row 8 | Yes | |
| Stale artifact: grill status changed after the architecture compiled | `compile` (architecture lane re-runs) | row 6 (stale). Out-of-scope subcase: a Finder sibling graph is ignored, row 2 resolves only the named graph. Invalid subcase: spec blob URL does not resolve → `spec-written` absent → row 7 | Yes | |
| Contradictory suggestion: handoff `next_action: result`, no verified plan | `plan-join` | suggestion is priority 4; row 9 | Yes | |
| Nested executor substitution: no subagents in `compile` | `compile` runs spec and discovery lanes inline; same exits | gate boundary unchanged; row 7 next | Yes | |
| Premature completion: plan written but blob URL not verified | `plan-join`, not `result` | row 10 needs a verified plan; row 9 | Yes | |

Validation: stale, out-of-scope and invalid subcases are in row 7; the
checkpoint row and steering row stay distinct; no mismatch, so no repair.

Next suggested route: `audit.md`

Blockers: none

## Audit Outcome

Phase: audit

Status: complete

Validation:

- O1–O19 each map to a state, gate or `SKILL.md` section with evidence.
- `node apps/cli/skills/agnostic/docs/write-graph-based-skills/scripts/graph-json.mjs check apps/cli/skills/phases/requirements-phase` prints `ok`.
- Every gate exit writes a durable handoff or, inside delivery, a durable artifact.
- `human_steering_required` is terminal until user direction resolves it.
- Markdown cannot enforce exclusive writers, execution ordering, or atomic
  persistence; the lane joins rely on the gate waiting for every lane.

Next suggested route: none

Blockers: none

Resume identity: none

## Repair Outcome: Grill Desk Track

Trigger: the orchestrator-phase Grill Desk (2026-12-10). In an Orchestrated
Track with the desk `on`, every gate question escalates to the Orchestrator.

Artifacts: `SKILL.md` Orchestrated Track (lines `round posted`, `grill closed`,
`requirements done`; own spec folder; branch with no PR; run decisions
import); `phases/grill.md` exits; `graph.json` regenerated. No gate or route
changed.

Validation: `graph-json.mjs check` exits 0.
