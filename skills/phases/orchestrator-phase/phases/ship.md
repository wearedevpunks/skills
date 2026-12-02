# Ship

## Entry Guard

Enter only when the router selected this gate: a Track is `landed` and a
Charter target still needs its release or deploy.

## Inputs

- the `landed` Track rows
- the Charter: release and deploy targets, their deploy and guard commands,
  Human Gates, secret stores
- the Siblings rows with their agreements, and
  [the Host binding](../references/hosts.md) Relay Envelope

## Actor-Like Gate Boundary

Ship owns releases and deploys of landed work. It delegates every wait to a
Worker and keeps the Ledger write.

## Bounded Action

1. **Gate.** A production deploy, infrastructure that costs money, and a
   production data deletion outside an approved merged migration become
   Needs-you items and wait. Package publishes and dev and staging deploys
   proceed.
2. **Agreements.** Run the Ledger's agreement check for the Track and the
   target. A deploy whose agreement does not hold waits: send the sibling one
   `status` line that names what waits, and exit `waiting_agreement`.
3. **Guard.** Run the target's guard command from the Charter. Never start a
   deploy while another deploy to the same target runs; a deploy to another
   target does not block it.
4. **Release or deploy.** Start it, then hand the wait to a Worker that
   reports the live version.
5. **Secrets.** A secret the deploy needs is first looked up in the Charter's
   secret stores; a new secret the Orchestrator generates goes into the
   project's store; a secret only the human holds is asked through the ask
   secret Capability.
6. **Write.** Mark the Track `shipped` per target once the live version
   matches. Then send a `status` line to each sibling whose agreement or
   dependency names the Track.

## Invariants

- No overlapping deploys to one target.
- No production deploy without approval.
- No deploy before its agreements hold.

## Completion Evidence

- per target: the release or deploy run and its live version
- the Needs-you id for each gated target
- the agreement check result and each `status` line sent to a sibling

## Declared Exits

- `complete` `shipped`: each due target runs the landed version.
- `checkpoint` `gated`: a Needs-you item holds a target.
- `no-op` `deploy_busy`: a Worker waits for the target's guard to clear.
- `no-op` `waiting_agreement`: an agreement with a sibling holds the deploy.
- `blocked` `deploy_failed`: the failure goes to the owning Track as a defect.
- `human_steering_required`: a deploy needs access no store holds and no
  other Track can move; the Ledger names the access.

## Durable Handoff

Write the Track rows, Siblings rows, Needs-you items and one Events line through
[the Track Ledger contract](../references/ledger.md).

## Stop Or Router Re-entry

Re-enter [the router](router.md) after a `complete`, `checkpoint`, `no-op` or
`blocked` exit. Stop after `human_steering_required`.
