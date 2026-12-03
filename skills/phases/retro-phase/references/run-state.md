# Run State

Each retro keeps its durable state in one **run dir**,
`.devpunks/delivery/<goal>/`, because the factory reads every run's done
signal from `.devpunks/delivery/<goal>/handoff.md`.

| Entry | Goal |
| --- | --- |
| Run entry, Factory Run source | `retro-<source run id>` |
| Run entry, named transcript | `retro-<slug of the transcript or session name>` |
| Batch entry | `retro-batch-<first day of the input list, YYYY-MM-DD>` |

The run dir stays in the working tree, where the factory reads it. The retro
commits nothing.

## Files

- `mining.md`: the **Mining Record**, written by [mine](../phases/mine.md).
- `findings.md`: the **Findings Record**, written by
  [classify](../phases/classify.md) and completed by
  [write-tickets](../phases/write-tickets.md).
- `handoff.md`: the Retro Handoff below.

## Mining Record

- **Entry:** `run` or `batch`, and the goal.
- **Sources:** each source read: run id or transcript path, revision or
  saved-at time, and the Ticket Source of the ticket that started the run.
- **Excluded:** each source skipped as retro-sourced, with the ticket that
  proves it; or `none`.
- **Signals:** run entry only: each ledger signal and the evidence that
  explains it.
- **Steering:** each human correction: the source, its position, a quote of
  at most 30 words, and the behavior it corrects.
- **Findings:** one row per finding: id (`F1`, `F2`, ...), a one-line
  statement, the cited evidence (two or more items for a batch pattern), and
  the `$retro` category; or `none`.

## Evidence Citation

Every evidence item names its artifact and its position, so a reader opens the
exact place:

- transcript: `<transcript path or URL>#<message index>` and the speaker;
- file: `<path>:<line>` at a named revision;
- run ledger: `<run id>` and the `run_events` row or ledger signal;
- panel: `<run id>`, the gate or Agent question, and the answer;
- Run Thread: `<run id>` and the reply index (`0` is the first reply);
- pull request or pipeline: its URL and the check or review comment.

## Findings Record

One row per Mining Record finding:

| Field | Value |
| --- | --- |
| id | the Mining Record id |
| kind | `Bug` or `Fog` |
| criteria | the escalation item that decided (`Fix 1-4` all held, or `Escalate <n>`), with its evidence |
| destination | `harness` or `project`, and the backlog root it names |
| source key | `retro:<goal>:<id>` |
| ticket | the stable provider ID and URL from readback, or `pending` |

## Retro Handoff

Every gate exit overwrites `handoff.md` before it re-enters the router. A
`# Retro Handoff` heading, then one `field: value` line per field, in this
order:

```text
entry: run | batch
goal: <goal>
gate: <graph.json gate id where the run now stands>
phase: <graph.json gate id of the gate that exited>
outcome: complete | blocked | done | human_steering_required
tickets: <each ticket ID and URL> | none
next_action:
blocker: <exact blocker> | none
```

`gate`, `phase`, `outcome` and `blocker` have the meaning of the
`delivery-phase` Delivery Handoff, so one reader reads both. `outcome: done`
is the done signal: the factory then checks the `tickets` through its backlog.
`tickets: none` with `outcome: done` means the Mining Record lists no finding.

The handoff is lower authority than the tickets and the records. A field that
current evidence contradicts loses, and the next exit rewrites it.
