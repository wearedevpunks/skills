# Router

Select exactly one gate or outcome from current evidence. Re-derive it on
every entry, also on a cold resume.

## Inputs

- the entry: Bug entry, standalone, or scoped entry (see `SKILL.md`)
- Bug and standalone entries: the run dir files of
  [run state](../references/run-state.md); Bug entry also the ticket's
  current state, read fresh
- scoped entry: the caller's failure, scope and current evidence

## Authority

1. Current direct evidence: the ticket's state, the pull request, a rerun.
2. The Triage Record and the evidence record.
3. The Debugging Handoff.

A lower source that a higher source contradicts loses. Repair the lower
record before you select a route.

## Routing Order

Select the first match.

1. The handoff outcome is `human_steering_required` and the decision it names
   is still open: terminal `human_steering_required`.
2. Bug or standalone entry whose handoff outcome is `blocked` and whose
   blocker still holds: blocked `blocked`.
3. Scoped entry whose last gate exit is `blocked`, or whose confirmed cause
   has the criteria result `escalate`: terminal `returned`.
4. Bug entry with no route in the Triage Record: [triage.md](triage.md).
5. Bug entry whose handoff outcome is `done` and whose ticket readback shows
   the route's writeback: terminal `done`.
6. Bug entry, route `close`: [close.md](close.md).
7. Bug entry, route `question`: [answer.md](answer.md).
8. Bug entry whose route is `product_decision`, or whose confirmed cause has
   the criteria result `escalate`: [escalate.md](escalate.md).
9. Fix path with no reproduction status: [reproduce.md](reproduce.md).
10. Fix path with no `confirmed` cause: [diagnose.md](diagnose.md).
11. Standalone whose confirmed cause has the criteria result `escalate`:
    terminal `human_steering_required`.
12. Fix path with no verified fix: [fix.md](fix.md).
13. Bug entry whose ship outcome is `complete`, with the pull request open:
    terminal `fixed`.
14. Bug entry with a verified fix: [ship.md](ship.md).
15. Standalone with a verified fix and the review command handed over:
    terminal `fixed`.
16. Scoped entry with a verified fix: terminal `returned`.

The fix path is a Bug entry with route `fix`, a standalone entry, or a scoped
entry. A scoped entry selects no triage, close, answer, escalate or ship gate.

Load only the selected gate. Every gate exit writes its record and re-enters
here.

## Extension Points

| Point           | Fires at                                                                                                                                                     | Evidence passed                                                                                                             |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `on-question`   | `diagnose` exit `human_steering_required` (standalone: the next action exceeds the run's bounds); Routing Order 11 before terminal `human_steering_required` | the evidence record with the decision needed; the Debugging Handoff                                                         |
| `on-checkpoint` | none                                                                                                                                                         | none                                                                                                                        |
| `on-terminal`   | terminal `done`, `fixed`, `returned` or `human_steering_required`                                                                                            | the Debugging Handoff (`outcome`, `route`); the Triage Record; the evidence record; the ticket readback or the pull request |
