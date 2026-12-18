# Grill

## Entry Guard

Enter only when the router selected this gate: input is not plan-only, and
the grill is not closed and confirmed, the user replied to a pending grill
checkpoint, or `returned_gaps` names an unresolved decision.

## Inputs

- the bounded scope, or the resolved Finder context graph
- the matching `requirements-grill` status and log, when they exist
- the user's reply, when present
- returned decision gaps from `compile`, or from plan-only input that changes
  accepted architecture decisions

## Actor-Like Gate Boundary

Grill owns decision closure. It delegates the interview to
`requirements-grill`: HITL when standalone, AFK inside delivery by
[Inside Delivery](../SKILL.md#inside-delivery).

## Bounded Action

1. Read the matching `requirements-grill` status before its log. Summarize
   accepted, rejected, superseded, parked, and unresolved branches. If no
   matching status exists, start the bounded Requirements Grill directly.
2. Hand each returned decision gap to `requirements-grill` as an unresolved
   branch.
3. While material decisions remain open, use `requirements-grill` for the
   interview. Research recommendations are evidence, not decisions.
4. When every material branch is settled at its Target Altitude or explicitly
   parked, let `requirements-grill` close: the user confirms shared
   understanding (inside delivery, the grill's confirmation Autonomous
   Decision) and closes the grill.

## Invariants

- Decisions close only through `requirements-grill`.
- No architecture, spec, backlog or plan artifact changes here.

## Completion Evidence

- the branch summary of step 1
- the status `Closure` line `closed R<N>` and confirmation `confirmed`, or the
  pending grill question, confirmation or closure request

## Declared Exits

- `complete` `grill_closed`: the user confirmed shared understanding (inside
  delivery, the confirmation Autonomous Decision; in an Orchestrated Track,
  the Orchestrator's reply), the grill is closed, and
  every remaining branch is closed or explicitly parked; `returned_gaps` is
  `none`.
- `checkpoint` `grill_reply_required`: `requirements-grill` stopped at a
  round, confirmation or closure request that waits for the user (in an
  Orchestrated Track, for the Orchestrator). Inside delivery this exit does
  not occur, except in an Orchestrated Track.
- `human_steering_required`: a decision falls outside the bounded scope; the
  record names the decision and its evidence. Inside delivery, an
  out-of-bounds Autonomous Decision replaces this exit.

## Durable Handoff

Write the [Requirements Handoff](router.md#requirements-handoff). Inside
delivery, the grill status and log are the durable outcome.

## Stop Or Router Re-entry

After `grill_closed`, re-enter [the router](router.md). On a checkpoint or
steering exit, stop.
