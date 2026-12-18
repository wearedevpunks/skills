# Plan Join

## Entry Guard

Enter only when the router selected this gate: the projection lanes returned
and no verified retained `PLAN.md` exists for that spec identity and Write
Backlog result.

## Inputs

- the Write Backlog result, or `no provider`
- the plan lane standing at its `create-plan` task graph
- the retained pair

## Actor-Like Gate Boundary

Plan Join owns the route on the Write Backlog result. `create-plan` owns the
task graph and `PLAN.md` retention.

## Bounded Action

1. Route on the Write Backlog result:
   - A written result resumes `create-plan` at its task graph with that
     result.
   - With no backlog provider, `create-plan` continues at once with
     `task_identity_mode: planning-only`.
   - A blocked result (a configured provider failed, or credentials,
     permissions, or a standalone projection boundary are missing) stops this
     phase with no plan and returns the exact blocked delta.
2. Require `create-plan` to commit and push or explicitly retain `PLAN.md`,
   then verify its immutable blob URL resolves bytes matching the plan.

## Invariants

- No plan exists without a written Write Backlog result or `no provider`.
- The compiled pair stays retained on a blocked result.

## Completion Evidence

- the retained `PLAN.md` identity and its verified immutable blob URL
- or the exact blocked delta

## Declared Exits

- `complete` `plan_retained`: the retained plan is verified.
- `blocked` `backlog_blocked`: the Write Backlog result is blocked; the record
  holds the exact blocked delta. Inside delivery, this is the missing-access
  stop of [Inside Delivery](../SKILL.md#inside-delivery).

## Durable Handoff

Write the [Requirements Handoff](router.md#requirements-handoff) with the plan
identity, or the blocked delta in `blocker`. Inside delivery, the retained
plan is the durable outcome.

## Stop Or Router Re-entry

After `plan_retained`, re-enter [the router](router.md). On a blocked exit,
stop.
