# Triage

Triage decides what one Bug is before anyone fixes it. It gathers current
facts free of the ticket, sweeps the Bug's scope for State Bugs, finds linked
work, links that work on the ticket, and selects exactly one route.

## Guard

Bug entry, and the run dir holds no Triage Record with a route.

## Inputs

- the Bug ticket: key, URL, and every Bug issue template section
- the repository at its current revision
- the installed `$parallel-research`, `$model-checking` and `$write-backlog`
- [escalation criteria](../references/escalation-criteria.md)

## Steps

Write each result into the Triage Record (`<run dir>/triage.md`, see
[run state](../references/run-state.md)) as you finish it.

1. **Scope.** Name the code areas that the Signal, Evidence and Reproduction
   point to, as paths, symbols, commands or routes. Done when the record
   lists the scope.
2. **Blind research.** Run `$parallel-research` in blind mode over the scope.
   This gate is the coordinator: it writes the questions and never shows the
   ticket to a lane. Done when the record holds the report path, the
   revision and a passed leak check. A `blind-unavailable` return is a
   blocker.
3. **State Inventory.** Run [state-inventory.md](../references/state-inventory.md)
   over the scope. Done when the record holds the Lead Ledger, or the State
   Assurance skip line.
4. **Linked work.** Search the backlog and the repository host for:
   - open and closed issues with the same Signal or symptom;
   - open pull requests that may fix it;
   - pull requests merged since the last known good state that may cause it,
     from the changed paths in the scope.

   Read each candidate before you list it. Done when the record lists each
   linked item with its URL, its kind (`duplicate`, `same symptom`,
   `may fix`, `may cause`) and the evidence, or states "no linked work" with
   the searches made.
5. **Route.** Select the first route that matches:

   | Route | When |
   | --- | --- |
   | `close` | A linked issue or open pull request already covers the Bug, or the facts show the Signal does not occur at the current revision. |
   | `question` | The ticket asks how something works, or the Signal is the intended behavior; the facts answer it. |
   | `fix` | A Lead's Claim fails, or the [escalation criteria](../references/escalation-criteria.md) select fix. |
   | `product_decision` | The escalation criteria select escalate. |

   Done when the record holds exactly one route, the row that matched, and
   for `fix` or `product_decision` the escalation item with its evidence.
6. **Link.** Send the linked work to `$write-backlog` triage writeback for
   this exact Bug. Done when the readback shows each linked item on the
   ticket, or the record states "no linked work".

## Declared Exits

- `complete`: the Triage Record holds one route and the linked work is on the
  ticket.
- `blocked`: blind research is unavailable, the ticket lacks a template
  section that triage needs, or a `write-backlog` write fails; the record
  names the blocker.

Write the [Debugging Handoff](../references/run-state.md#debugging-handoff)
with `phase: triage`, then re-enter the router.
