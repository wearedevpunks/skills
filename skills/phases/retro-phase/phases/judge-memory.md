# Judge Memory

Judge Memory reads what the project learned since its last batch: knowledge
versions, Autonomous Decisions with their outcome, and closed interrupts and
notices. It proposes Product Map changes and makes a Harness finding of each decision kind that people
reversed two or more times.

## Guard

A project batch whose Mining Record has no complete Memory section: none, or
one that does not end with `exit: complete`.

## Inputs

- the Mining Record: its `Entry` and `Findings`
- the [memory inputs](#memory-inputs) that the `on-memory-inputs` Extension
  Point returns
- [run state](../references/run-state.md): the Memory section and the
  evidence citation format

## Memory Inputs

- Fire the [`on-memory-inputs`](router.md#extension-points) Extension Point.
  Its attachment answers for the window from the start of the project's last
  batch with `{ knowledge, decisions, answers, cursor? }`:
  - `knowledge`: `{ identity, kind, change, commit, path }` per Knowledge
    Index version;
  - `decisions`: `{ id, question, decision, outcome }` per Autonomous
    Decision, `outcome` `held` or `reversed`;
  - `answers`: `{ kind, question, answer, who?, when }` per closed interrupt
    or notice.
- While the answer holds `cursor`, fire the point again with that `cursor`:
  the next page of the same window. The last page has no `cursor`.
- No attachment at the point: record `memory inputs: none`; steps 2 to 4
  then find nothing to compare.

## Steps

Write each result into the Memory section of the Mining Record as you finish
it. On a resume, keep each result already in the section and continue after
it.

1. **Read.** Read every page. Done when the last page has no `cursor`, or
   the point has no attachment, and the section records the window start and the item count of each list.
2. **Map changes.** Compare the knowledge versions and the answers with the
   project's Product Map. Each feature, flow or rule that the evidence shows
   changed, added or removed is one map change proposal, citing its
   knowledge identity, commit or answer. A proposal takes no effect until the
   product owner reviews it. Done when every knowledge version and answer was
   compared, and each proposal is listed with its evidence.
3. **Record.** Fire the [`on-map-proposals`](router.md#extension-points)
   Extension Point with the map change proposals. Its attachment records them
   in the run output record and answers with each proposal's source key or
   `held` reason. No attachment at the point: record each proposal as
   `held: no decorator`. Done when the section names each proposal's source
   key or its `held` reason.
4. **Reversals.** Sort the `reversed` decisions by decision kind: the choice
   that the question asks for, judged from its question and decision, also
   when two questions word it differently. Each kind with two or more
   reversals is one finding: append it to the Mining Record `Findings` with
   the next free id, pattern `reversed-decision`, the skill and step that
   made the decisions, and each decision id with the run that made it. Done
   when every reversed decision belongs to one kind, and each kind with two
   or more reversals has its finding.

## Declared Exits

- `complete`: the Memory section records the window, every proposal with
  its source key or `held` reason, and every reversal kind; it ends with
  `exit: complete`.
- `blocked`: the attachment at `on-memory-inputs` or `on-map-proposals`
  reports a failure, or the run dir cannot be written. The section names the
  failure.

Write the [Retro Handoff](../references/run-state.md#retro-handoff) with
`phase: judge-memory`, then re-enter the router.
