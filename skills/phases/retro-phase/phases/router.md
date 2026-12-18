# Router

Select exactly one gate or outcome from current evidence. Re-derive it on
every entry, also on a cold resume.

## Inputs

- the entry: run entry or batch entry (see `SKILL.md`), and its sources
- the run dir files of [run state](../references/run-state.md), with
  `workspace-outputs.json`
- each ticket that the Findings Record names, read fresh through
  `$write-backlog`

## Authority

1. Current direct evidence: the tickets read back from the backlog, and the
   proposal results that the precedent tools returned.
2. The Mining Record, the Findings Record and `workspace-outputs.json`.
3. The Retro Handoff.

A lower source that a higher source contradicts loses. Repair the lower
record before you select a route.

A **project batch** is a batch entry whose Mining Record `Entry` names a
project. A run entry, and the global batch that names no project,
are not project batches: they skip `judge-memory` and `distil-precedents`.
A section is complete when it ends with its `exit: complete` line.

## Routing Order

Select the first match.

1. The handoff outcome is `human_steering_required` and the decision it names
   is still open: terminal `human_steering_required`.
2. The handoff outcome is `blocked` and its blocker still holds: blocked
   `blocked`.
3. The run dir holds no Mining Record: [mine.md](mine.md).
4. A project batch whose Mining Record has no complete Memory section:
   [judge-memory.md](judge-memory.md).
5. A project batch whose Mining Record has no complete Precedents section:
   [distil-precedents.md](distil-precedents.md).
6. The Mining Record lists no finding: terminal `done`.
7. A Mining Record finding has no Findings Record row: [classify.md](classify.md).
8. A Findings Record row has no ticket that reads back with its source key:
   [write-tickets.md](write-tickets.md).
9. Every finding has a ticket that reads back with its source key: terminal
   `done`.

Load only the selected gate. Every gate exit writes its record and re-enters
here.

## Extension Points

| Point           | Fires at                                                                                         | Evidence passed                                                                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `on-question`   | `write-tickets` exit `human_steering_required` (`$write-backlog` leaves an ambiguity to a human) | the Findings Record; the ambiguity that `$write-backlog` returned                                                                                 |
| `on-checkpoint` | none                                                                                             | none                                                                                                                                              |
| `on-terminal`   | terminal `done` or `human_steering_required`                                                     | the Retro Handoff; the Mining Record with its Memory and Precedents sections; `workspace-outputs.json`; the Findings Record; the ticket readbacks |
| `on-run-threads`          | `mine` step 1, batch entry: once for each input run that is not excluded                          | the input run id; the Mining Record `Entry` |
| `on-memory-inputs`        | `judge-memory` step 1: once for each page, until an answer holds no `cursor`                     | the Mining Record `Entry`; the `cursor` of the previous answer, when one |
| `on-map-proposals`        | `judge-memory` step 3, after step 2 lists the map change proposals                               | each map change proposal with its evidence; the run dir |
| `on-precedent-candidates` | `distil-precedents` step 1                                                                       | the Mining Record `Entry` and Memory section |
| `on-precedent-proposal`   | `distil-precedents` steps 3 and 4: once for each group of 3 or more cases and each promotion     | the member case ids, the decision signature and the scope (`project`, `team` or `template`) |
