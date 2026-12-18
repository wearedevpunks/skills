# Answer

## Entry Guard

Enter only when the router selected this gate: a Rounds row is `open`, a
`classifying` row has its Worker result recorded, or every `decision` item of
an `asked` row is answered.

## Inputs

- the Rounds rows in those states and their round files
- `grill.md`: Sources, Amendments, Seam owners, Answers
- the Charter's Grill section
- the `decision` Needs-you items and the human's recorded answers
- [the Grill Desk](../references/grill-desk.md)

## Actor-Like Gate Boundary

While the desk is `on`, Answer is the only answerer of Track questions and
the only relayer of their answers. Classification is Worker legwork; Answer
keeps every answer, item and relay.

## Bounded Action

1. **Classify.** For the `open` rows, run one Worker per cluster by
   [Workers](../references/grill-desk.md#workers), mark the rows
   `classifying`, and exit `classifying`.
2. **Settle.** For each classified question:
   - Orchestrator-owned: pass the
     [Fit Check](../references/grill-desk.md#fit-check), then write the
     Answer; write a Seam owners row with the first answer that places a
     seam; send each consistency call to every Track it touches.
   - Human-owned: open or join its `decision` item by
     [Decision Items](../references/grill-desk.md#decision-items).
3. **Ask.** When this turn opened `decision` items, send one report with
   every open item, mark their rows `asked`, and continue with the rows that
   have every answer.
4. **Relay.** For each row whose every question has an Answer: write the
   Amendments its human answers need, send the Track its reply by
   [Relay](../references/grill-desk.md#relay), and mark the row `relayed`.

## Invariants

- Every answer is in Answers before its relay.
- A human-owned question takes its answer only from the human's own words.
- One topic gets one answer across Tracks.
- No question tool; questions reach the human only as lines in a report.

## Completion Evidence

- the Answers lines and Amendment rows written in this turn
- the `decision` items opened, or the reply sent per relayed row
- the Workers started, per cluster

## Declared Exits

- `complete` `relayed`: one or more rows got their reply.
- `checkpoint` `asked`: `decision` items wait for the human; every row with
  all its answers was relayed.
- `no-op` `classifying`: Workers classify the open rows.

## Durable Handoff

Write `grill.md`, then the Rounds rows, Needs-you items and one Events line
through [the Track Ledger contract](../references/ledger.md).

## Stop Or Router Re-entry

Re-enter [the router](router.md).
