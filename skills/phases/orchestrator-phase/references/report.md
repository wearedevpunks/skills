# Report Contract

Every message the human reads from the Orchestrator has three parts, in this
order, written through `$wait-what`: items by their names, codes only in
brackets or links.

1. **Needs you.** Every open Needs-you item, one line each, led by its id:
   `N3 — Merge the chat release PR (new functionality): reply "go N3".`
   A `decision` item takes its full form from
   [Decision Items](grill-desk.md#decision-items), so the human can answer
   without opening the round. Write "nothing" when the list is empty.
2. **Changed since last report.** State changes only: Tracks that moved,
   merges, releases, deploys, verifications, Autonomous Decisions taken.
3. **Running.** Each live Track and Worker in one line, with the verdict of
   the Liveness read in [Listen](../phases/listen.md) of this turn:
   `running` (an active run), `waiting on <what>`, `stalled` (restarted), or
   `remote` (a Remote Track's newest relayed line and its send time).
   The Ledger and earlier lines name the state to expect, never the verdict.

The first report of a run also shows the Charter in short form.
