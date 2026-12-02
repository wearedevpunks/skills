# Router

Select exactly one gate or outcome from current evidence. Re-derive it on
every entry, also on a cold resume.

## Inputs

- the entry: run entry or batch entry (see `SKILL.md`), and its sources
- the run dir files of [run state](../references/run-state.md)
- each ticket that the Findings Record names, read fresh through
  `$write-backlog`

## Authority

1. Current direct evidence: the tickets read back from the backlog.
2. The Mining Record and the Findings Record.
3. The Retro Handoff.

A lower source that a higher source contradicts loses. Repair the lower
record before you select a route.

## Routing Order

Select the first match.

1. The handoff outcome is `human_steering_required` and the decision it names
   is still open: terminal `human_steering_required`.
2. The handoff outcome is `blocked` and its blocker still holds: blocked
   `blocked`.
3. The run dir holds no Mining Record: [mine.md](mine.md).
4. The Mining Record lists no finding: terminal `done`.
5. A Mining Record finding has no Findings Record row: [classify.md](classify.md).
6. A Findings Record row has no ticket that reads back with its source key:
   [write-tickets.md](write-tickets.md).
7. Every finding has a ticket that reads back with its source key: terminal
   `done`.

Load only the selected gate. Every gate exit writes its record and re-enters
here.
