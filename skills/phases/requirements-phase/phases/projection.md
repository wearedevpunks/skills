# Projection

## Entry Guard

Enter only when the router selected this gate: `spec-written` evidence exists
(for plan-only input, the supplied current retained pair) and the projection
lanes have not returned for that spec identity.

## Inputs

- the retained pair and its verified stable blob URLs
- the discovery lane's report, when present
- the caller's accepted provider projection boundary, when supplied
- current provider evidence
- for plan-only input, the supplied current Write Backlog result

## Actor-Like Gate Boundary

Projection owns lane scheduling. The backlog lane runs in a subagent; the plan
lane runs in this agent, since `create-plan` may grill the user or, inside
delivery, settle Autonomous Decisions. `write-backlog` owns the backlog
items; `create-plan` owns its steps.

## Bounded Action

1. **Projection wave.** Start both lanes at once:
   - **Backlog lane** (subagent): honor the caller's accepted provider
     projection boundary; a missing boundary returns a blocked backlog delta
     while retaining the compiled pair (inside delivery, an Autonomous
     Decision by [Inside Delivery](../SKILL.md#inside-delivery)). Pass the verified
     stable blob URL and current provider evidence to `write-backlog`. Write Backlog derives the
     Stories, Tasks, and blocker graph supported by the accepted result. With
     no prior Finder projection, it may reuse, enrich, or create the
     accepted placement through Product Area, Initiative, and Epic before
     placing those delivery items.
     Each Story is a shippable product outcome.
     Each Task is atomic, independently
     ownable, and understandable from its Story and stable specification.
     With no backlog provider configured, this lane does not start. For
     plan-only input, it does not start: the supplied Write Backlog result
     stands.
   - **Plan lane** (this agent): invoke `create-plan` with the retained pair
     and the discovery lane's report; for plan-only input, on the same spec
     folder. It runs every step before its task graph while the backlog lane
     runs.
2. Wait until the backlog lane returns its Write Backlog result, or did not
   start, and the plan lane stands at its task graph.

## Invariants

- No backlog item is written before `spec-written`.
- The plan lane writes no task graph before `plan-join`.

## Completion Evidence

- the Write Backlog result (written or blocked) with provider readback, the
  supplied plan-only result, or `no provider`
- the plan lane standing at its task graph

## Declared Exits

- `complete` `lanes_returned`: both lanes returned as stated above.

## Durable Handoff

Write the [Requirements Handoff](router.md#requirements-handoff) with the
Write Backlog result in `context_pointers`. Inside delivery, provider readback
is the durable outcome.

## Stop Or Router Re-entry

Re-enter [the router](router.md).
