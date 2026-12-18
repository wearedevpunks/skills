# Spec Join

## Entry Guard

Enter only when the router selected this gate: `architecture-written` exists
for the current grill status and log, a spec draft and discovery result
exist, and `spec-written` evidence is absent.

## Inputs

- the exact retained architecture of `architecture-written`
- the spec lane's draft
- the same confirmed grill status and log

## Actor-Like Gate Boundary

Spec Join owns the join order. `create-spec` owns the spec, the code
assignment, the Spec traceability mapping and retention.

## Bounded Action

1. Invoke `create-spec` with that exact retained architecture, the spec
   lane's draft, and the same confirmed sources. Create Spec checks the draft
   against the architecture, assigns real outcome and criterion codes,
   completes the architecture's canonical Spec traceability mapping, and
   retains the enriched architecture before binding its final immutable
   identity in the spec. This metadata amendment accepts no new design.
   The compiler preserves source question anchors and unchanged codes/selectors.
2. Apply this order to every delivery, including existing, resumed and local
   work; reuse only current, matching retained artifacts with complete mapping.
3. Require `create-spec` to verify both retained artifact URLs and the spec's
   reference to the enriched architecture, then push or explicitly retain the
   spec commit before `write-backlog` can run.

## Invariants

- The spec binds the final immutable identity of the enriched architecture.
- No design decision changes here.
- `write-backlog` does not start before `spec-written`.

## Completion Evidence

- `spec-written`: the spec and enriched architecture identities, both
  verified retained blob URLs, and the pushed or explicitly retained spec
  commit
- or the compiler's atomic `spec-not-ready` result with each gap

## Declared Exits

- `complete` `spec_written`: `spec-written` evidence holds.
- `blocked` `spec_not_ready`: pending or unresolved mappings or local-only
  artifacts returned the compiler's atomic `spec-not-ready` result; the
  record names each gap.

## Durable Handoff

Write the [Requirements Handoff](router.md#requirements-handoff) with the spec
and architecture identities. Inside delivery, the retained pair is the
durable outcome.

## Stop Or Router Re-entry

After `spec_written`, re-enter [the router](router.md). On a blocked exit,
stop.
