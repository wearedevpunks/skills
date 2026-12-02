# Close

The `close` route ends a Bug that needs no work of its own: a duplicate, a
Bug that an open issue or pull request already covers, or a Signal that does
not occur.

## Guard

Bug entry, and the Triage Record route is `close`.

## Inputs

- the Triage Record: the linked work and the facts that selected `close`
- the installed `$write-backlog`

## Steps

1. Write one comment for the ticket: the reason, the covering issue or pull
   request, and the facts with their `file:line` references.
2. Send `$write-backlog` triage writeback for this exact Bug:
   - covered by an issue: close the Bug as a duplicate of that issue;
   - covered by an open pull request: link the pull request and leave the
     Bug open, so the pull request closes it when it merges;
   - not occurring: close the Bug with the comment.

Done when the readback shows the comment and the close or link on the ticket.

## Declared Exits

- `done`: the readback shows the writeback.
- `blocked`: a `write-backlog` write fails; the record names it.

Write the [Debugging Handoff](../references/run-state.md#debugging-handoff)
with `phase: close` and `route: close`, then re-enter the router.
