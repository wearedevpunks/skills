# Run State

Each retro keeps its durable state in one **run dir**,
`.devpunks/delivery/<goal>/`, because the run's caller reads every run's done
signal from `.devpunks/delivery/<goal>/handoff.md`.

| Entry                                     | Goal                                                                             |
| ----------------------------------------- | -------------------------------------------------------------------------------- |
| Run entry, named run source               | `retro-<source run id>`                                                          |
| Run entry, named transcript               | `retro-<slug of the transcript or session name>`                                 |
| Batch entry, project batch                | `retro-batch-<workspace project id>-<first day of the input window, YYYY-MM-DD>` |
| Batch entry, global batch with no project | `retro-batch-<day the run started, YYYY-MM-DD>`                                  |

When the first message names a run dir, use that run dir. The global batch
remains only until each project has its own batch. The run dir stays in the
working tree, where the run's caller reads it.
The retro commits nothing.

## Files

- `mining.md`: the **Mining Record**, written by [mine](../phases/mine.md).
- `findings.md`: the **Findings Record**, written by
  [classify](../phases/classify.md) and completed by
  [write-tickets](../phases/write-tickets.md).
- `workspace-outputs.json`: the run output record of a project batch, written
  by the attachment at the `on-map-proposals` Extension Point that
  [judge-memory](../phases/judge-memory.md) fires; absent when the run has no
  item to send.
- `handoff.md`: the Retro Handoff below.

## Mining Record

- **Entry:** `run` or `batch`, the goal, and for a batch the Workspace
  project or `none`.
- **Sources:** each source read: run id or transcript path, revision or
  saved-at time, and the Ticket Source of the ticket that started the run.
- **Excluded:** each source skipped as retro-sourced, with the ticket that
  proves it; or `none`.
- **Signals:** run entry only: each ledger signal and the evidence that
  explains it.
- **Steering:** each human correction: the source, its position, a quote of
  at most 30 words, and the behavior it corrects.
- **Findings:** one row per finding: id (`F1`, `F2`, ...), a one-line
  statement, the cited evidence (two or more items for a batch pattern), the
  `$retro` category, the pattern (`signal-cause`, `steering-correction`,
  `reversed-decision` or `precedent-promotion`), the Harness skill and its
  step or `none`, and the decision ids or `none`; or `none`.
- **Memory:** project batch only, written by
  [judge-memory](../phases/judge-memory.md): the window start and the item
  count of each list; each map change proposal with its evidence and its
  source key or `held` reason; each reversal kind with its decision ids;
  then `exit: complete`.
- **Precedents:** project batch only, written by
  [distil-precedents](../phases/distil-precedents.md): the kept case ids and
  the count set aside; each group with its signature, cases and proposal
  answer (proposed, the broken rule id, or `candidate: <n> cases`); each
  promotion with its scope or its finding id; or `no precedent source`; then
  `exit: complete`.

## Evidence Citation

Every evidence item names its artifact and its position, so a reader opens the
exact place:

- transcript: `<transcript path or URL>#<message index>` and the speaker;
- file: `<path>:<line>` at a named revision;
- run ledger: `<run id>` and the `run_events` row or ledger signal;
- panel: `<run id>`, the gate or Agent question, and the answer;
- Run Thread: `<run id>` and the reply index (`0` is the first reply);
- memory input: the Autonomous Decision id, the knowledge identity with its
  commit, or the answer's kind and `when`;
- precedent: the case id, or the proposal's signature and answer;
- pull request or pipeline: its URL and the check or review comment.

## Findings Record

One row per Mining Record finding:

| Field       | Value                                                                                                                 |
| ----------- | --------------------------------------------------------------------------------------------------------------------- |
| id          | the Mining Record id                                                                                                  |
| kind        | `Bug` or `Fog`                                                                                                        |
| criteria    | the escalation item that decided (`Fix 1-4` all held, or `Escalate <n>`), with its evidence                           |
| destination | `harness` or `project`, and the backlog root it names                                                                 |
| source key  | `retro:<goal>:<id>`                                                                                                   |
| content     | `identifiers` (a `harness` row from a project other than the Harness project) or `evidence`, written by write-tickets |
| ticket      | the stable provider ID and URL from readback, or `pending`                                                            |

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

A Decorator Skill adds its own lines after these fields, such as
`decorators:`; its `SKILL.md` names each line.

`gate`, `phase`, `outcome` and `blocker` have the meaning of the
`delivery-phase` Delivery Handoff, so one reader reads both. `outcome: done`
is the done signal: the run's caller then checks the `tickets` through its
backlog.
`tickets: none` with `outcome: done` means the Mining Record lists no finding.

The handoff is lower authority than the tickets and the records. A field that
current evidence contradicts loses, and the next exit rewrites it.
