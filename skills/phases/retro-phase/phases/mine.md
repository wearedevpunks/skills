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
  gate answers and Agent-question answers; a project batch lists only its
  project's runs
- batch entry: the [Run Threads](#run-threads) of the input runs, through
  the `on-run-threads` Extension Point
- the ticket that started each source run, read through `$write-backlog`
- the installed `$retro`: its candidate categories
- [run state](../references/run-state.md): the Mining Record and the
  evidence citation format

## Steps

Write each result into the Mining Record (`<run dir>/mining.md`) as you
finish it.

1. **Sources.** Write the `Entry`: `run` or `batch`, the goal, and for a
   batch the project that the run dir names
   (`retro-batch-<project>-<date>`) or `none`. Read each source. A project
   batch reads only its own project's runs: move each input run of another
   project to `Excluded` with its project. Move each source run that a
   retro-sourced ticket started (its `Source` section names
   `Ticket Source: Retrospective Run`) to `Excluded`, with that ticket. Batch
   entry: read the Run Thread of each input run that is not excluded. Done when every source
   is listed as read or excluded, and, in a batch entry, each input run lists
   its Run Thread or `no Run Thread`.
2. **Signals.** Run entry: trace each ledger signal (a retry, human steering,
   many review rounds, CI red after a local pass, a stale readiness claim) to
   its cause in the transcript and the run's artifacts. Done when each signal
   has a cause with cited evidence, or the record states that the evidence
   shows no cause.
3. **Steering.** Read every human message in each transcript, every gate
   answer and Agent-question answer, and every Run Thread reply. List each one that corrects the Agent:
   it rejects, redirects, repeats an instruction, or supplies a fact the
   Agent could have found. Done when every human message and answer was read
   and each correction is listed with its citation.
4. **Findings.** Apply the `$retro` categories to the signals and the
   corrections, and write the findings. A run entry makes a finding of each
   signal cause and each correction. A batch entry makes a finding only of a
   pattern: the same correction or the same signal cause in two or more
   sources, with each occurrence cited. Merge the occurrences of one cause
   into one finding. Name the pattern: `signal-cause` or
   `steering-correction`. When the cause sits in a Harness skill, name that
   skill and its step or gate id. Done when each finding has an id, a
   statement, its cited evidence, its category, its pattern, and its skill
   and step or `none`; or the record states `Findings: none`.

## Run Threads

A Run Thread holds one run: a root, and one reply for each run event, oldest
first. A batch entry reads the Run Threads as one more source of human
steering, beside the saved transcripts and the gate answers.

- Fire the [`on-run-threads`](router.md#extension-points) Extension Point for
  each input run that is not excluded. Its attachment answers with that run's
  thread: the root, and the replies as text, oldest first.
- No attachment at the point, or an answer with no thread, records
  `no Run Thread` for that run; the other sources still apply.
- Run Threads are read-only for the retro: its findings go to the Mining
  Record and to tickets.

From `$retro`, use its candidate categories only: the Mining Record takes the
place of its step that shows the candidates to the user.

## Declared Exits

- `complete`: the Mining Record lists one or more findings, or it is a
  project batch: `judge-memory` and `distil-precedents` still add findings.
- `done`: the entry is not a project batch, the Mining Record states
  `Findings: none`, and every source was read or excluded.
- `blocked`: a source cannot be read (a transcript is missing, or the input
  list is empty or unreadable); the record names it.

Write the [Retro Handoff](../references/run-state.md#retro-handoff) with
`phase: mine`, then re-enter the router.
