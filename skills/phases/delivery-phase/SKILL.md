---
name: delivery-phase
description: Human-invoked AFK router for a scoped delivery goal using current artifacts and evidence.
disable-model-invocation: true
---

# Delivery Phase

## Quick Start

`delivery-phase` is a reusable phase router.

1. Read [phases/router.md](phases/router.md).
2. **Decorators** ([Decorator Skills](../write-graph-based-skills/references/authoring-contract.md#decorator-skills)).
   Read `decorators` from the Delivery Handoff file (on entry: from the
   prompt). For each decorator, load its `SKILL.md`, then its
   `references/delivery-phase.md`, and write
   `decorators: <decorator>[, <decorator>]` in the Delivery Handoff file. A
   named decorator that is not installed stops the run at entry as missing
   access. No `decorators` entry: run the core skill.
3. Inspect only enough issue, architecture, spec, plan, notes, diff, Pass Report,
   [Delivery Handoff file](references/phase-handoff.md#delivery-handoff-file),
   validation, and docs state to choose the current gate.
4. If approved artifact links or UI Evidence links are present, carry them as routing evidence.
5. Load exactly one phase file from `phases/`.
6. Complete that phase and write its Phase Result to the Delivery Handoff file. Full delivery re-enters routing immediately; other modes stop at their selected boundary.

Full delivery grants its selected inner steps the authority to reach closeout; a step beyond accepted bounds takes an out-of-bounds [Autonomous Decision](#afk). Progressive loading still exposes one phase at a time.

## AFK

`delivery-phase` is an **AFK** phase: the human starts it and is away until
its stop. Every mode, every phase file and every inner step it runs, including
Requirements Phase, `implement-spec`, `debugging-phase` and their workers,
settles each pending user question as an **Autonomous Decision** through the
local AFK action of [`$on-question`](../on-question/SKILL.md#local-afk). For
delivery:

- The decisions reserved for the human are those any delivery file or inner
  step names: `human_steering_required`, `review_budget_exhausted`, human
  direction.
- Record each decision in the Phase Result's `changed_facts` and in the
  Delivery Handoff's `autonomous_decisions`, by ID and one-line summary; the
  full record goes to the run's decisions file
  ([decision records](../on-question/references/decision-records.md)).
- The stop path for missing access is [human steering](phases/human-steering.md).

Every report the human reads opens with the full Autonomous Decisions list,
out-of-bounds first: the closeout report, every stop report and the PR body's
[Autonomous Decisions Block](phases/closeout.md#autonomous-decisions-block).
The local AFK action outranks any vendored inner skill (such as `$grilling`, `$tdd`,
`$swarm-planner`, `$debug-agent`, `$domain-modeling`, `$verify-behavior`)
that would ask, wait or stop; the calling skill maps each such point. Never
call `AskUserQuestion`, `request_user_input` or any other question tool during
delivery.

## Orchestrated Track

When the brief names an Orchestrator thread, this run is a **Track** of an
open `$orchestrator-phase`. AFK holds unchanged; three things change:

1. **Report up.** Send one line to the Orchestrator thread at each state
   change: every out-of-bounds Autonomous Decision, every stop report and the
   closeout exit. Send state changes only, never acks.
2. **Ready, not merge.** When PR Watch reports `mergeable` for the current
   head, closeout sends `ready <PR URL> @ <head commit>` to the Orchestrator
   and requests no merge review from the human. The Orchestrator merges while
   its phase is open; delivery still never merges. A new head sends a new
   `ready` line.
3. **Whole brief.** The brief's scope is the goal, even when it orders
   several steps (a hotfix, then the full PR). When one step reaches
   closeout, route to the next step in the same turn. The turn ends only at
   a [Stop Condition](#stop-conditions) or when every remaining step waits on
   the Orchestrator, a reply or access; the last line names what it waits on.

## Entry Modes

- **Full delivery:** user asks to deliver a bounded goal end to end.
- **Resume:** user returns after manual spec, plan, implementation, review, debugging, or docs work.
- **HITL checkpoint:** user explicitly wants one phase handled, then a manual stop.
- **Closeout:** user asks to finish evidence, docs, stack, tracker, or PR state after the work is already done.

## Phase Files

- [phases/router.md](phases/router.md): choose the next phase from artifacts and evidence.
- [phases/spec.md](phases/spec.md): route missing or stale Architecture/SPEC, backlog projection or plan proof to Requirements Phase.
- [phases/implement.md](phases/implement.md): execute the accepted plan.
- [phases/review.md](phases/review.md): prepare the explicit review handoff or
  route findings from a Pass Report.
- [phases/debug.md](phases/debug.md): investigate runtime-evidence failures.
- [phases/human-steering.md](phases/human-steering.md): stop for missing access that no Autonomous Decision can grant.
- [phases/docs-ingest.md](phases/docs-ingest.md): ingest docs-affecting changes or record a no-op.
- [phases/closeout.md](phases/closeout.md): finish tracker, PR, validation, and final report state; watch the open PR until it reports.

## Router Rules

- Read `router.md` and its continuity contract before selecting exactly one phase.
- Require the [Architecture/SPEC pair](references/artifact-state.md#architecturespec-pair-complete)
  before dependent dispatch in every entry mode, including local and resumed
  delivery. Reuse fresh matching authority; activate child skills only from
  their selected phase.
- One plan creates at most one pull request per Touched Repository; split or
  stack PRs only when the user explicitly asks. Every phase, including
  implementation, repair, review fixes, and docs, commits to that repository's
  branch and PR.
- Design-Owned UI Code from a `design-phase` promote commit is accepted input.
  Delivery adds logic, data, and the rest of the requirement to it. A change to a
  design-owned file is a defect fix only, recorded in the Phase Result.
- Full Delivery continues to closeout and takes an out-of-bounds Autonomous
  Decision at each bound. Other modes emit one common Phase Result and stop at
  their requested boundary.
- [references/context-continuity.md](references/context-continuity.md) owns
  Context Pointers, disposable packets, common Phase Results and legacy recovery.
- [references/phase-handoff.md](references/phase-handoff.md) owns durable delivery
  state, the compact Delivery Handoff and its file
  `.devpunks/delivery/<goal>/handoff.md`; [phases/review.md](phases/review.md)
  alone owns delivery review transitions and the two-completed-pass policy.
- Write every message the user reads, including relayed subagent reports,
  through `$wait-what`.
- Failed-task and repair evidence selects
  [references/failure-continuity.md](references/failure-continuity.md).

## Stop Conditions

- User explicitly requested a HITL checkpoint or one-phase mode and its resumable state was written.
- Router reaches closeout and final evidence is reported.
- Required access is missing and no [Autonomous Decision](#afk) can grant it.
- `human_steering_required` remains durable while its required access is missing.
