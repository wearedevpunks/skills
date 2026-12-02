# Classify

Classify sorts each finding into a Bug or a Fog with the shared criteria and
selects its backlog.

## Guard

A Mining Record finding has no Findings Record row.

## Inputs

- the Mining Record
- [escalation criteria](../../debugging-phase/references/escalation-criteria.md),
  shared with `debugging-phase`
- the Destinations section of `SKILL.md`
- [run state](../references/run-state.md): the Findings Record

## Steps

For each finding without a row, write its row into the Findings Record
(`<run dir>/findings.md`):

1. **Kind.** Apply the escalation criteria to the finding and its evidence.
   Fix selects `Bug`; escalate selects `Fog`; the criteria's tie-break
   selects `Fog`. Record the item that decided, with its evidence.
2. **Destination.** A Harness finding selects `harness`; every other finding
   selects `project`. Record the backlog root that the destination names.
3. **Source key.** Write `retro:<goal>:<finding id>`, and `ticket: pending`.

Done when every Mining Record finding has one row with its kind, criteria,
destination and source key.

## Declared Exits

- `complete`: every finding has a Findings Record row.
- `blocked`: the Harness destination cannot be read
  (`wearedevpunks/harness-intelligence` is not reachable); the record names
  the missing access.

Write the [Retro Handoff](../references/run-state.md#retro-handoff) with
`phase: classify`, then re-enter the router.
