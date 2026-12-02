# Diagnose

Prove one cause with runtime evidence.

## Guard

Fix path, the evidence record holds a reproduction status, and no cause is
`confirmed`.

## Inputs

- the evidence record and its reproduction
- Bug entry: the Triage Record, with its linked `may cause` pull requests and
  its blind research facts
- `implement-spec`'s `references/validation-scope.md` (Verification Tiers,
  New Discriminator, Observation Manifest)

## Steps

1. Run `$debug-agent`. Build 3-5 hypotheses. A linked `may cause` pull
   request is one hypothesis.
2. Test each hypothesis at the cheapest Verification Tier that can decide it:
   saved receipts and pure helpers first, then a focused reproduction on the
   Owned Stack. Before another expensive run, state its New Discriminator and
   confirm the Observation Manifest covers it. When the same observation is
   missing again, revise the diagnostic plan; do not rerun.
3. For independent hypotheses, unfamiliar subsystems, logs or prior art, you
   may run readonly `$parallel-research`. Merge its findings into the one
   evidence matrix.
4. Mark each hypothesis `confirmed`, `rejected` or `inconclusive`, and cite
   log lines, recordings, commands, test output or scenario evidence for each
   status.
5. Use `$show-me` to present the evidence matrix before you select a cause.
   The cited evidence and statuses stay authoritative.
6. For the confirmed cause, apply the
   [escalation criteria](../references/escalation-criteria.md) to its fix.
   Record `fix` or `escalate` with the item that decided.

Done when the evidence record holds the matrix with a status and cited
evidence for every hypothesis, and either one `confirmed` cause with its
criteria result, or the statement that no cause is proven.

## Declared Exits

- `complete`: one cause is confirmed with its criteria result.
- `blocked`: no cause is proven after the diagnostic plan is spent; the
  record names the missing observation.
- `human_steering_required`: standalone only, when the next action exceeds
  the run's bounds; the record holds the evidence and the decision needed.

Bug and standalone entries write the
[Debugging Handoff](../references/run-state.md#debugging-handoff) with
`phase: diagnose`. Then re-enter the router.
