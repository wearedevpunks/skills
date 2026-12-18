# Autonomous Decision Records

These rules apply to every Autonomous Decision a run takes: the
[local AFK action](../SKILL.md#local-afk) and every decorated run. One record
per decision lives in the run's decisions file; every other place carries only
its ID.

## ID

- A run without a Decorator Skill: `AD-<goal>-<n>`. `<goal>` is the run's
  goal folder name under `.devpunks/delivery/`.
- A decorated run: the ID form its Decorator Skill names; `AD-<goal>-<n>`
  when it names none.
- No segment holds a dot: ID readers take the text before the first dot as
  the run, so a goal name with a dot breaks the ID.
- `n` counts per thread: one more than the highest `n` in that thread's own
  handoff, starting at 1. Threads share no counter.
- An ID is permanent: never renumber or reuse it.

## Decisions file

Every run writes its full records to `.devpunks/delivery/<goal>/decisions.md`
(create the file and folder when absent).

1. **Write.** When the thread takes a decision, append its record before it
   acts on the answer. A thread appends only its own records and never edits a
   written one.
2. **Record.** A record starts at its `## <AD id>: <summary>` heading (the id
   runs to the first `: `, and the summary is one line); any other `## `
   heading ends it. Readers parse the `Bounds`, `Answer` and `How to reverse`
   lines. Write each record as:

   ```markdown
   ## AD-<id>: <one-line summary>

   - Bounds: in-bounds | out-of-bounds
   - Question: <the pending question>
   - Answer: <the chosen answer>
   - Evidence: <the artifacts and evidence behind the answer>
   - How to reverse: <the steps that undo the answer>
   ```

   A Decorator Skill may add its own lines after `Evidence`.
3. **Commit.** The run's next commit stages the file with its own paths. The
   file rides the request branch, so the records of earlier runs reach the
   delivery pull request.

Completion: each decision has exactly one record under its ID in the
decisions file of the thread's run.

## ID and summary elsewhere

The Delivery Handoff's `autonomous_decisions`, the Phase Result's
`changed_facts`, the grill log entry and the PR
[Autonomous Decisions Block](../../delivery-phase/phases/closeout.md#autonomous-decisions-block)
carry each decision as its ID, its bounds mark and the one-line summary. The
full record stays in the decisions file.

The PR block lists every record the PR adds: all records of each decisions
file the PR adds, and the new records of each decisions file it changes.
