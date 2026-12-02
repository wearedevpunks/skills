# Mine

Mine reads the sources and lists each finding with cited evidence. A finding
is a cause that future runs can remove: a missing check, a gap in a skill or
`AGENTS.md`, a slow lookup, a defect in a script, a decision that nobody
wrote down.

## Guard

The run dir holds no Mining Record.

## Inputs

- the entry and its sources: run entry, the source run's saved transcript, its
  run dir, pull request, pipelines and the ledger signals that started the
  retro; batch entry, the input list with each run's saved transcript and the
  panel's gate answers and Agent-question answers
- the ticket that started each source run, read through `$write-backlog`
- the installed `$retro`: its candidate categories
- [run state](../references/run-state.md): the Mining Record and the
  evidence citation format

## Steps

Write each result into the Mining Record (`<run dir>/mining.md`) as you
finish it.

1. **Sources.** Read each source. Move each source run that a retro-sourced
   ticket started (its `Source` section names `Ticket Source: Retrospective
   Run`) to `Excluded`, with that ticket. Done when every source is listed as
   read or excluded.
2. **Signals.** Run entry: trace each ledger signal (a retry, human steering,
   many review rounds, CI red after a local pass, a stale readiness claim) to
   its cause in the transcript and the run's artifacts. Done when each signal
   has a cause with cited evidence, or the record states that the evidence
   shows no cause.
3. **Steering.** Read every human message in each transcript and every gate
   answer and Agent-question answer. List each one that corrects the Agent:
   it rejects, redirects, repeats an instruction, or supplies a fact the
   Agent could have found. Done when every human message and answer was read
   and each correction is listed with its citation.
4. **Findings.** Apply the `$retro` categories to the signals and the
   corrections, and write the findings. A run entry makes a finding of each
   signal cause and each correction. A batch entry makes a finding only of a
   pattern: the same correction or the same signal cause in two or more
   sources, with each occurrence cited. Merge the occurrences of one cause
   into one finding. Done when each finding has an id, a statement, its cited
   evidence and its category, or the record states `Findings: none`.

From `$retro`, use its candidate categories only: the Mining Record takes the
place of its step that shows the candidates to the user.

## Declared Exits

- `complete`: the Mining Record lists one or more findings.
- `done`: the Mining Record states `Findings: none`; every source was read or
  excluded.
- `blocked`: a source cannot be read (a transcript is missing, or the input
  list is empty or unreadable); the record names it.

Write the [Retro Handoff](../references/run-state.md#retro-handoff) with
`phase: mine`, then re-enter the router.
