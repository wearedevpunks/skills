---
name: retro-phase
description: >-
  Writes retrospective findings as Bug or Fog tickets; a project's batch also
  judges its memory and proposes precedents. Use for a Retrospective Run, a
  batch retrospective over a project's recent runs, or a retro of a named run
  or session whose findings go to the backlog.
---

# Retro Phase

`retro-phase` is a graph-based phase. It mines the evidence of finished work
for findings, sorts each finding with the shared
[escalation criteria](../debugging-phase/references/escalation-criteria.md),
and writes each one through `$write-backlog`: a **Bug** for a mechanical or
obvious fix, a **Fog** for a structural, skill or architecture change.

The run writes its run dir and its tickets. A project batch also proposes
Product Map changes, precedents and promotions through the Decorator Skill
that fills its [Extension Points](phases/router.md#extension-points); that
decorator and its owners decide on each. The run leaves every skill, `AGENTS.md`, `CLAUDE.md`,
Codebase Rule, template and source file as it found them: a change that one
of them needs becomes a ticket that review carries out later.

## Quick Start

1. Classify the entry below.
2. **Decorators** ([Decorator Skills](../write-graph-based-skills/references/authoring-contract.md#decorator-skills)).
   Read `decorators` from the
   [Retro Handoff](references/run-state.md#retro-handoff) (on entry: from the
   prompt). For each decorator, load its `SKILL.md`, then its
   `references/retro-phase.md`, and write
   `decorators: <decorator>[, <decorator>]` in the Retro Handoff. A named
   decorator that is not installed stops the run at entry as missing access.
   No `decorators` entry: run the core skill.
3. Read [phases/router.md](phases/router.md) and select one gate or outcome
   from current evidence.
4. Load only the selected gate from `phases/`. Complete it and write its
   record.
5. Re-enter the router. Stop at a terminal or blocked outcome.

## Entry Modes

- **Run entry:** one source: a run that the retro's caller names, with the
  ledger signals that started the retro, or a run or session transcript that
  a human names. The retro explains each signal.
- **Batch entry:** the input list that the batch Retrospective Run receives:
  the runs since the last batch, their saved transcripts, and the gate answers
  and Agent-question answers. The retro also reads each input run's
  Run Thread through the `on-run-threads` Extension Point. The retro mines human steering and
  finds patterns that repeat across runs. A **project batch** names one
  project in its run dir and reads only that project's runs and
  memory; after `mine` it runs `judge-memory` and `distil-precedents`, then
  `classify` and `write-tickets`. The run entry runs neither.

Both entries skip every source run that a retro-sourced ticket started: a
retro never reviews a retro.

## Destinations

- A **Harness finding** changes Harness Intelligence content: a skill that
  `hi` installs, a Harness prompt surface, hook or Pack rule. It goes to the
  Harness Intelligence backlog: the destination that `.devpunks/settings.json`
  names in the `wearedevpunks/harness-intelligence` repository.
  A `reversed-decision` or `precedent-promotion` finding is always a Harness
  finding.
- Every other finding goes to the project's backlog: the destination of the
  project's own `.devpunks/settings.json`.

The source project is the Harness project when the source runs' repository
is `wearedevpunks/harness-intelligence`. A Harness ticket from any other
project carries identifiers only; any doubt selects identifiers only.

## Phase Files

- [phases/router.md](phases/router.md): select one gate or outcome.
- [phases/mine.md](phases/mine.md): read the sources and list findings with
  cited evidence.
- [phases/judge-memory.md](phases/judge-memory.md): project batch only; read
  the project's memory inputs, propose map changes, find reversed decisions.
- [phases/distil-precedents.md](phases/distil-precedents.md): project batch
  only; group candidate cases and propose precedents and promotions.
- [phases/classify.md](phases/classify.md): sort each finding into Bug or Fog
  and select its destination.
- [phases/write-tickets.md](phases/write-tickets.md): write each finding
  through `$write-backlog` and read it back.

[references/run-state.md](references/run-state.md) holds the run dir, the
records and the Retro Handoff. [scripts/harness-ticket.mjs](scripts/harness-ticket.mjs)
renders the identifiers-only Harness ticket. `graph.json` is generated from the router and
gates by `write-graph-based-skills`.
