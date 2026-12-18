# Compile

## Entry Guard

Enter only when the router selected this gate: the grill is closed and
confirmed (inside delivery, the grill's confirmation Autonomous Decision),
the remaining branches are closed or explicitly parked, `spec-written`
evidence is absent, and a lane output is missing or stale.

## Inputs

- the closed grill status and log; every lane starts from the same pair
- the fresh lane outputs of an earlier `compile` exit, when present
- the backlog provider configuration

## Actor-Like Gate Boundary

Compile owns lane scheduling and reconciliation. The architecture lane is the
critical path and runs in this agent; the spec and discovery lanes run in
subagents. Each lane's child skill owns its artifact.

## Bounded Action

1. **Compile wave.** Start every lane whose output is missing or stale at
   once, from the same grill status and log. Reuse each fresh lane output.
   - **Architecture lane:** invoke `create-architecture`. Require its
     artifact contract in the installed `create-architecture` skill's
     `references/artifact-contract.md`:
     sibling `ARCHITECTURE.md`, `status: compiled`, `readiness: agent-ready`, exact
     source identities and accepted details, and verified retained blob URL.
     Architecture compilation requires no spec input.
   - **Spec lane** (subagent): invoke `create-spec` in draft mode: its steps
     1 to 4 from the confirmed sources, with the candidate written outside the
     planning surface. The draft waits for no architecture.
   - **Discovery lane** (subagent): run `planning-discovery` for
     `create-plan`; when a backlog provider is configured, also run step 1 of `write-backlog` to
     prove the destination. Both are readonly.

   With no subagents, run the spec and discovery lanes inline after the
   architecture lane; the joins stay.
2. Wait until every started lane returns.
3. Reconcile:
   - An `architecture-not-ready` result discards the spec draft and returns
     each exact gap to its upstream owner; unresolved decisions return to
     `requirements-grill` through `returned_gaps`.
   - A missing backlog destination returns its exact `hi ensure` guidance to
     the user now. The run continues; `plan-join` stops on the blocked Write
     Backlog result.

## Invariants

- Every lane binds the same grill status and log identities.
- The spec draft stays outside the planning surface until `spec-join`.
- The discovery lane writes nothing.

## Completion Evidence

- `architecture-written`: the retained architecture and its artifact-contract
  proof, or the `architecture-not-ready` gaps with their owners
- the spec draft path, or its discard
- the discovery report path and the destination proof, `hi ensure` guidance,
  or `no provider`

## Declared Exits

- `complete` `lanes_returned`: every lane returned with `architecture-written`.
- `complete` `decisions_returned`: `architecture-not-ready` named unresolved
  decisions; the draft is discarded and `returned_gaps` names each decision.
- `blocked` `architecture_not_ready`: `architecture-not-ready` named a gap
  that no decision closes; the record names the gap and its owner.

## Durable Handoff

Write the [Requirements Handoff](router.md#requirements-handoff) with the lane
outputs in `context_pointers`. Inside delivery, the retained architecture is
the durable outcome; a lost draft or discovery report re-runs its lane.

## Stop Or Router Re-entry

After a `complete` exit, re-enter [the router](router.md). On a blocked exit,
stop.
