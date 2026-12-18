---
name: requirements-phase
description: Close bounded product decisions, project the accepted delivery backlog, and retain its execution plan.
disable-model-invocation: true
---

# Requirements Phase

Requirements Phase is independently invocable. It is the only orchestration
route for `requirements-grill -> create-architecture -> create-spec -> write-backlog -> create-plan`.
It is a Durable Workflow Graph with six gates: `grill`, `compile`,
`spec-join`, `projection`, `plan-join` and `result`. After grill closure the
chain runs as parallel **lanes** inside `compile` and `projection` that meet
at **joins**: each join waits only for the identity it binds.

## Bootstrap

1. Load [the router](phases/router.md) on every invocation and resume.
2. **Decorators** ([Decorator Skills](../write-graph-based-skills/references/authoring-contract.md#decorator-skills)).
   Read `decorators` from the Requirements Handoff (on entry: from the
   prompt; inside delivery: from the Delivery Handoff). For each decorator,
   load its `SKILL.md`, then its `references/requirements-phase.md`, and
   write `decorators: <decorator>[, <decorator>]` in the Requirements Handoff
   (inside delivery: write nothing). A named decorator that is not installed
   stops the run at entry as missing access. No `decorators` entry: run the
   core skill.
3. Recompute the route from current evidence and the Requirements Handoff;
   the transcript is never required.
4. Load exactly the one gate the router selects, or return its single
   terminal, checkpoint or blocked outcome.
5. After the gate writes its durable outcome, re-enter this bootstrap. Stop at
   a terminal, checkpoint or blocked outcome.

The router is the only route authority. Gate files own executable work and
every child-skill activation.

## Inputs

- Direct bounded requirements input, including any narrower caller-supplied
  provider projection boundary. This route creates no Fog or Finder
  artifact and no Grilling provider item implicitly.
- Plan-only input: a current retained pair and Write Backlog result whose
  `PLAN.md` is missing, stale, or needs an execution-only amendment within
  accepted bounds (from `delivery-phase` or `implement-spec`). Skip the grill
  and both compilers; run the plan lane of `projection` and `plan-join` only,
  with `create-plan` on the same spec folder. A change to accepted
  architecture decisions is not plan-only: it returns to `requirements-grill`.
- Optional Finder context, only when the caller supplies a Fog, Finder child,
  Research child, Prototype child, or durable Finder handoff. Resolve the exact
  identity and its owning Fog graph. Load only that graph. Requirements Phase
  does not load or take ownership of sibling work.

The optional context loader is an input adapter to this phase, not a second
workflow or a Finder lifecycle owner.

## OnQuestion

Route each pending user question through [`$on-question`](../on-question/SKILL.md);
it picks the HITL, local AFK or decorated action.

## Inside Delivery

Inside AFK `delivery-phase`, this phase runs AFK and passes AFK to every
child skill. Each pending user question, in this phase or in a child skill,
becomes an [Autonomous Decision](../delivery-phase/SKILL.md#afk), with no
question tool:

- `requirements-grill` settles its rounds, parks, glossary questions,
  confirmation, and closure by its
  [Inside AFK Delivery](../requirements-grill/SKILL.md#inside-afk-delivery)
  map and logs each decision in the grill log.
- `create-plan` and `write-backlog` settle their own questions by their AFK
  carve-outs.
- A missing provider projection boundary is an in-bounds Autonomous Decision:
  project the accepted specification's scope.

Only missing access stops this phase for the human: a configured provider
that fails, or missing credentials or permissions, returns the blocked
backlog delta of `plan-join`.

The delivery parent owns `handoff.md` of the goal. Inside delivery, this phase
writes no Requirements Handoff: each gate's durable outcome is its own
artifacts, and `result` returns the Requirements result to the delivery
`spec` phase.

## Orchestrated Track

When the brief names an Orchestrator thread, this phase is the shaping step
of an `$orchestrator-phase` Track. With the Charter's Grill desk `on`, every
question of every gate escalates to the Orchestrator through `$on-question`,
and `requirements-grill` posts its rounds by its
[Orchestrated Track](../requirements-grill/SKILL.md#orchestrated-track) map.
With the desk `off`, the human grills here as usual.

- **Lines.** Send the Orchestrator thread one line at each state change:
  `round posted` (from the grill), `grill closed` (the `grill` gate's
  `grill_closed`), and `requirements done` (the `result` gate: the
  architecture, specification and plan identities and the head commit). The
  Orchestrator starts delivery in this same thread on `requirements done`.
  Send one line for any stop, with its blocked delta. State changes only,
  never acks.
- **Own folder.** Write this Track's architecture, specification and plan in
  its own spec folder. A sibling Track's contract is a linked dependency,
  never an edit in that Track's folder.
- **Branch, no PR.** Commit and push the artifacts to the Track branch; they
  ride in the Track's delivery PR.
- **Decisions.** Import the Charter's Grill Sources and every Amendment of the
  run's `grill.md` as answered.

## Messages

Write every message the user reads in this phase, including relayed subagent
reports, through `$wait-what`.

## Phase Files

- [phases/router.md](phases/router.md): select one gate or outcome; holds the
  Extension Points and the Requirements Handoff.
- [phases/grill.md](phases/grill.md): close the decisions through
  `requirements-grill`.
- [phases/compile.md](phases/compile.md): architecture, spec draft and
  discovery lanes.
- [phases/spec-join.md](phases/spec-join.md): final spec and enriched
  architecture.
- [phases/projection.md](phases/projection.md): backlog and plan lanes.
- [phases/plan-join.md](phases/plan-join.md): route on the Write Backlog
  result and retain the plan.
- [phases/result.md](phases/result.md): return the Requirements result.

## Boundary

Requirements Phase owns decision closure, compilation order, lane scheduling,
and authorization
of delivery-depth projection. `write-backlog` owns hierarchy derivation,
provider mechanics, mutation approval, and readback. `create-plan` owns the
task graph and `PLAN.md` retention. Finder remains optional
context and owns no part of this workflow.

Grilling-child, specification, Story, and Task cardinality are outputs of the
accepted requirements and current evidence, never invocation prerequisites.
