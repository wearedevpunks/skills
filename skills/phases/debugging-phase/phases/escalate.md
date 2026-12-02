# Escalate

The `product_decision` route hands a structural finding to people: a Fog in
the backlog and a human-needed notification.

## Guard

Bug entry, and the route is `product_decision`: from the Triage Record, or
from a cause in the evidence record that the
[escalation criteria](../references/escalation-criteria.md) escalate.

## Inputs

- the Triage Record and the evidence record, when one exists
- the escalation item that decided, with its evidence
- the installed `$write-backlog`

## Steps

1. Write the Fog's uncertainty: the decision that people must make, the
   options the facts support, and the escalation item with its evidence.
2. Send `$write-backlog` Fog intake for one Fog, with this Bug as its
   provenance, then triage writeback for this exact Bug: link the Fog and
   close the Bug.
3. Notify: in a Factory Run, the handoff's `outcome: done` with
   `route: product_decision` lets the Factory settle the run and notify the
   Owner. Outside a Factory Run, name the Fog in the exit report for the
   human.

Done when the readback shows the Fog, its link on the Bug, and the closed Bug.

## Declared Exits

- `done`: the readback shows the Fog and the closed, linked Bug.
- `blocked`: a `write-backlog` write fails; the record names it.

Write the [Debugging Handoff](../references/run-state.md#debugging-handoff)
with `phase: escalate` and `route: product_decision`, then re-enter the
router.
