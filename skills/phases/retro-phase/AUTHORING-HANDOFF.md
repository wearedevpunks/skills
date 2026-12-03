# Authoring Handoff: retro-phase

Phase: audit
Status: complete
Scope: Create the graph-based `retro-phase` (SPEC AC-125, AC-126, AC-148;
OUT-018, OUT-024; ARCHITECTURE FLOW-014, ARC-031).
Artifacts: `SKILL.md`, `phases/router.md`, three gates, `references/run-state.md`,
`graph.json`.
Validation: `node <write-graph-based-skills>/scripts/graph-json.mjs check apps/cli/skills/phases/retro-phase` exits 0.
Domain state: no open authoring obligation.
Next suggested route: none.
Blockers: none.
Resume identity: none.

## Obligation Map

| Obligation | Mandatory | Survives interruption | Evidence artifact | Owner | Audit criterion |
| --- | --- | --- | --- | --- | --- |
| Bug or Fog per finding (AC-125) | yes | yes | Findings Record `kind` and `criteria` | `classify` | every row names the escalation item that decided |
| Shared escalation criteria (AC-027) | yes | n/a | `../debugging-phase/references/escalation-criteria.md` | `classify` | one linked file; no local copy |
| Harness findings to this repository's backlog (AC-125, Q15) | yes | yes | Findings Record `destination` | `classify` | `harness` rows name the Harness Intelligence backlog |
| Writes only through `write-backlog` (AC-125) | yes | yes | ticket readback | `write-tickets` | no gate writes a ticket by another path |
| Batch mode mines human steering (AC-126) | yes | yes | Mining Record `Steering` and `Findings` | `mine` | every human message and answer read; patterns cite two or more sources |
| Batch mode reads Run Threads (AC-178) | yes | yes | Mining Record `Sources` and `Steering` | `mine` | each input run lists its Run Thread or `no Run Thread`; replies cited by index |
| Edits no skill, `AGENTS.md` or rule (AC-126) | yes | n/a | `git status` shows only the run dir | all gates | gates write only the run dir and tickets |
| No retro of a retro (INV-006, second guard) | yes | yes | Mining Record `Excluded` | `mine` | retro-sourced sources are excluded with their ticket |
| Done signal (AC-067, AC-068) | yes | yes | `handoff.md` `outcome: done`, `tickets` | `mine`, `write-tickets` | terminal `done` requires readback or `Findings: none` |
| Idempotent retry | yes | yes | source key `retro:<goal>:<id>` | `write-tickets` | Bug intake reads back an existing source key and writes nothing |

## State and Topology

| State | Entry guard | Next |
| --- | --- | --- |
| unmined | no Mining Record | `mine` |
| empty | `Findings: none` | terminal `done` |
| unclassified | a finding without a row | `classify` |
| unwritten | a row without a read-back ticket | `write-tickets` |
| written | every row read back | terminal `done` |

Graph layer: branch at mine (findings or none) and at classify (Bug or Fog,
harness or project); cycle: every gate re-enters the router, and a partial
write-tickets resumes at the first unwritten row; skip: excluded retro-sourced
sources, an empty Mining Record; checkpoint: none planned;
`human_steering_required` is the terminal for a `write-backlog` ambiguity.

## Route Matrix

| Scenario | Predicted | Derived | Match |
| --- | --- | --- | --- |
| Baseline: new Retrospective Run | `mine` | rule 3 | yes |
| Branch: no finding | terminal `done` | rule 4 | yes |
| Repair cycle: one Fog write failed, blocker cleared | `write-tickets` | rule 6 | yes |
| Human checkpoint | none planned | none | yes |
| Human steering: two Bugs share one source key | terminal `human_steering_required` | rule 1 | yes |
| Cold resume after `classify` exit | `write-tickets` | rule 6 from the Findings Record | yes |
| Stale handoff says `done`, one ticket missing | `write-tickets` | rule 7 fails readback; rule 6 | yes |
| Contradictory suggested route loses to evidence | readback wins | Authority 1 over 3 | yes |
| Nested executor: factory Retrospective Run in a VM | same gates; done signal read by the factory | rules 3-7 | yes |
| Premature completion: handoff `done` before readback | not `done` | rule 7 needs readback per row | yes |
