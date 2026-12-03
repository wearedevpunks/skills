---
name: retro-phase
description: >-
  Writes retrospective findings as Bug or Fog tickets. Use for a
  Retrospective Run, a batch retrospective over recent runs, or a retro of a
  named run or session whose findings go to the backlog.
---

# Retro Phase

`retro-phase` is a graph-based phase. It mines the evidence of finished work
for findings, sorts each finding with the shared
[escalation criteria](../debugging-phase/references/escalation-criteria.md),
and writes each one through `$write-backlog`: a **Bug** for a mechanical or
obvious fix, a **Fog** for a structural, skill or architecture change.

Tickets are the only output. The run writes its run dir and its tickets, and
leaves every skill, `AGENTS.md`, `CLAUDE.md`, Codebase Rule and source file as
it found them: a change that one of them needs becomes a ticket that review
carries out later.

## Quick Start

1. Classify the entry below.
2. Read [phases/router.md](phases/router.md) and select one gate or outcome
   from current evidence.
3. Load only the selected gate from `phases/`. Complete it and write its
   record.
4. Re-enter the router. Stop at a terminal or blocked outcome.

## Entry Modes

- **Run entry:** one source: a Factory Run that the factory names at Settle,
  with the ledger signals that started the Retrospective Run, or a run or
  session transcript that a human names. The retro explains each signal.
- **Batch entry:** the input list that the batch Retrospective Run receives:
  the runs since the last batch, their saved transcripts, and the panel's gate
  answers and Agent-question answers. The retro also reads each input run's
  Run Thread through `factory_read_threads`. The retro mines human steering and
  finds patterns that repeat across runs.

Both entries skip every source run that a retro-sourced ticket started: a
retro never reviews a retro.

## Destinations

- A **Harness finding** changes Harness Intelligence content: a skill that
  `hi` installs, a Harness prompt surface, hook or Pack rule. It goes to the
  Harness Intelligence backlog: the destination that `.devpunks/settings.json`
  names in the `wearedevpunks/harness-intelligence` repository.
- Every other finding goes to the project's backlog: the destination of the
  project's own `.devpunks/settings.json`.

## Phase Files

- [phases/router.md](phases/router.md): select one gate or outcome.
- [phases/mine.md](phases/mine.md): read the sources and list findings with
  cited evidence.
- [phases/classify.md](phases/classify.md): sort each finding into Bug or Fog
  and select its destination.
- [phases/write-tickets.md](phases/write-tickets.md): write each finding
  through `$write-backlog` and read it back.

[references/run-state.md](references/run-state.md) holds the run dir, the
records and the Retro Handoff. `graph.json` is generated from the router and
gates by `write-graph-based-skills`.
