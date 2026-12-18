---
name: debugging-phase
description: >-
  Triages and fixes Bugs with runtime evidence. Use for a Bug ticket or Bug
  Run, for broken behavior, failing smoke checks, logs, recordings or runtime
  symptoms, or when delivery-phase or review-phase finds a runtime failure.
---

# Debugging Phase

`debugging-phase` is a graph-based phase. It triages a Bug first, then takes
one route; its fix path reproduces, proves a cause, fixes and verifies with
runtime evidence.

## Quick Start

1. Classify the entry below.
2. **Decorators** ([Decorator Skills](../write-graph-based-skills/references/authoring-contract.md#decorator-skills)).
   Read `decorators` from the
   [Debugging Handoff](references/run-state.md) (on entry: from the prompt).
   For each decorator, load its `SKILL.md`, then its
   `references/debugging-phase.md`, and write
   `decorators: <decorator>[, <decorator>]` in the Debugging Handoff. A named
   decorator that is not installed stops the run at entry as missing access.
   No `decorators` entry: run the core skill.
3. Read [phases/router.md](phases/router.md) and select one gate or outcome
   from current evidence.
4. Load only the selected gate from `phases/`. Complete it and write its
   record.
5. Re-enter the router. Stop at a terminal or blocked outcome.

## Entry Modes

- **Bug entry:** the input is a Bug ticket: a Bug Run, or a human who names a
  Bug. Triage runs first. Every ticket change goes through `$write-backlog`.
- **Standalone:** a runtime symptom with no ticket, on a developer machine.
  The fix path runs; there is no triage and no ticket write. The run ends by
  handing the human the `$review-phase` command.
- **Scoped entry:** `delivery-phase` or `review-phase` calls the phase for a
  runtime failure inside its scope. The fix path runs inside the caller's
  scope. It triages nothing, writes no ticket, opens no pull request, and
  returns the [Debugging Result](references/run-state.md#debugging-result) to
  the caller.

Bounds: a scoped entry patches only inside the caller's scope; a Bug or
standalone entry patches only the Bug's scope or the reported behavior. A
standalone next action beyond these bounds returns `human_steering_required`
with the evidence and the decision needed.

## Phase Files

- [phases/router.md](phases/router.md): select one gate or outcome.
- [phases/triage.md](phases/triage.md): blind research, State Inventory,
  linked work, one route.
- [phases/close.md](phases/close.md): close or attach a Bug.
- [phases/answer.md](phases/answer.md): answer a question and close.
- [phases/escalate.md](phases/escalate.md): a Fog and a human-needed
  notification.
- [phases/reproduce.md](phases/reproduce.md): make the failure visible.
- [phases/diagnose.md](phases/diagnose.md): prove one cause.
- [phases/fix.md](phases/fix.md): fix the proven cause and verify.
- [phases/ship.md](phases/ship.md): pull request, merge, verify on the
  Environment Target.

`references/` holds the shared material that gates point to:
[run state](references/run-state.md) (run dir, records, Debugging Handoff,
Debugging Result), [escalation criteria](references/escalation-criteria.md)
(shared with `retro-phase`), the
[State Inventory](references/state-inventory.md) and the
[State Bug path](references/state-bug.md). `graph.json` is generated from the
router and gates by `write-graph-based-skills`.

## OnQuestion

Route each pending user question through [`$on-question`](../on-question/SKILL.md);
it picks the HITL, local AFK or decorated action.

## Inside AFK Delivery

A scoped entry inside AFK `delivery-phase` settles every pending question or
human decision as an
[Autonomous Decision](../delivery-phase/SKILL.md#afk) and records it in the
Phase Result's `changed_facts`.

- **Next action exceeds bounds:** take an out-of-bounds Autonomous Decision
  and continue.
- **Blocker other than access:** take an Autonomous Decision per delivery's
  [failure continuity](../delivery-phase/references/failure-continuity.md):
  another approach, debt capture or a narrower scope.
- **`human_steering_required`:** return it only for missing access
  (credentials, permissions or an unreachable provider), with the
  missing-access record.
- **`$debug-agent` (vendored; apply these instead of its user steps):** write
  and run the reproduction yourself (`$verify-behavior` `reproduce` on the
  Owned Stack, or a script); rerun it yourself to verify; read the log after
  your own run and rerun on an empty log; report a logging server that fails
  to start to the caller as the exact blocker. Ask the user nothing.

A Bug entry decides the same way: a question that the evidence cannot settle
selects the `product_decision` route.

## Parallel Rules

- Readonly research may fan out over independent hypotheses or areas; blind
  research lanes never see the ticket.
- Disjoint worker fixes are allowed only after the cause is proven and file
  ownership is explicit. A speculative fix against an unproven hypothesis is
  never allowed.
- Merge every worker finding into the one evidence matrix before a patch.
- In a scoped entry, parallel workers stay inside the caller's scope unless
  they only read.
