# Answer

The `question` route answers the ticket and closes it.

## Guard

Bug entry, and the Triage Record route is `question`.

## Inputs

- the Triage Record: the blind research facts that answer the question
- the installed `$write-backlog`

## Steps

1. Write the answer: how the code behaves today, with the `file:line`
   references from the blind research report.
2. Send `$write-backlog` triage writeback for this exact Bug: the answer as a
   comment, then close the Bug.

Done when the readback shows the answer and the closed status.

## Declared Exits

- `done`: the readback shows the answer and the closed status.
- `blocked`: a `write-backlog` write fails; the record names it.

Write the [Debugging Handoff](../references/run-state.md#debugging-handoff)
with `phase: answer` and `route: question`, then re-enter the router.
