# Reproduce

Make the failure visible before any hypothesis or fix.

## Guard

Fix path (Bug route `fix`, standalone, or scoped entry), and the evidence
record holds no reproduction status.

## Inputs

- Bug entry: the Bug ticket and the Triage Record
- standalone: the broken behavior, artifact links or paths, the reproduction
  command or manual scenario, the expected and the observed behavior
- scoped entry: the validation or review failure and the caller's scope
- routed learning artifacts on prior bugs, edge cases and prevention notes in
  the scope

## Steps

1. Scan the routed learning artifacts of the scope. Note each prior bug or
   edge case that bears on the symptom in the evidence record.
2. Select the reproduction:
   - a State Bug symptom, or a Triage Record Lead whose Claim failed: run
     **Reproduce** of the [State Bug path](../references/state-bug.md);
   - visibly exercisable behavior: run `$verify-behavior` in `reproduce` mode;
   - otherwise: a script, a focused test, or the given command.
3. Seed the evidence matrix with the reproduction status and its cited
   evidence. A blocked reproduction is evidence of the blocker, never proof
   that the failure occurred or disappeared.

Done when the evidence record holds the reproduction status (`reproduced`,
`not reproduced` or `blocked`) with cited evidence.

## Declared Exits

- `complete`: the status is `reproduced` or `not reproduced`.
- `blocked`: the reproduction needs access, an artifact or an environment that
  the run lacks; the record names it.

Bug and standalone entries write the
[Debugging Handoff](../references/run-state.md#debugging-handoff) with
`phase: reproduce`. Then re-enter the router.
