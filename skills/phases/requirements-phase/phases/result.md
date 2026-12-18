# Result

## Entry Guard

Enter only when the router selected this gate: a verified retained plan
exists and no Requirements result was returned for the current identities.

## Inputs

- the retained architecture, specification and plan, with their verified
  stable blob URLs
- the Write Backlog result, or `no provider`
- the exact residual delta

## Actor-Like Gate Boundary

Result owns the one Requirements result. It changes no artifact.

## Bounded Action

1. Return one stable Requirements result naming the retained architecture,
   specification and plan, their exact identities and verified stable blob
   URLs, plus the Write Backlog result and exact residual delta. The result is
   ready for `delivery-phase`.
2. Inside delivery, return it to the delivery `spec` phase.
3. In an Orchestrated Track, send its line by
   [Orchestrated Track](../SKILL.md#orchestrated-track).

## Invariants

- Every identity in the result is current and its blob URL verified.

## Completion Evidence

- the Requirements result as returned

## Declared Exits

- `complete` `requirements_complete`: the Requirements result was returned.
  The router then returns its terminal, where `on-terminal` fires.

## Durable Handoff

Write the [Requirements Handoff](router.md#requirements-handoff) with the
result identities in `context_pointers` and `next_action: delivery-phase`.

## Stop Or Router Re-entry

Re-enter [the router](router.md).
