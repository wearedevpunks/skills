# Authoring Handoff: retro-phase

Phase: audit
Status: complete
Scope: Create the graph-based `retro-phase` (SPEC AC-125, AC-126, AC-148;
OUT-018, OUT-024; ARCHITECTURE FLOW-014, ARC-031). Repair 2026-12-05
(repo-knowledge T20: AC-003, AC-004, AC-008 to AC-015,
AC-054, INV-002): project batch with `judge-memory` and `distil-precedents`,
identifiers-only Harness tickets.
Artifacts: `SKILL.md`, `phases/router.md`, five gates, `references/run-state.md`,
`scripts/harness-ticket.mjs`, `graph.json`.
Validation: `node <write-graph-based-skills>/scripts/graph-json.mjs check apps/cli/skills/phases/retro-phase` exits 0.
Domain state: no open authoring obligation.
Next suggested route: none.
Blockers: none.
Resume identity: none.

## Obligation Map

| Obligation                                                       | Mandatory | Survives interruption | Evidence artifact                                                            | Owner                                | Audit criterion                                                                             |
| ---------------------------------------------------------------- | --------- | --------------------- | ---------------------------------------------------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------- |
| Bug or Fog per finding (AC-125)                                  | yes       | yes                   | Findings Record `kind` and `criteria`                                        | `classify`                           | every row names the escalation item that decided                                            |
| Shared escalation criteria (AC-027)                              | yes       | n/a                   | `../debugging-phase/references/escalation-criteria.md`                       | `classify`                           | one linked file; no local copy                                                              |
| Harness findings to this repository's backlog (AC-125, Q15)      | yes       | yes                   | Findings Record `destination`                                                | `classify`                           | `harness` rows name the Harness Intelligence backlog                                        |
| Writes only through `write-backlog` (AC-125)                     | yes       | yes                   | ticket readback                                                              | `write-tickets`                      | no gate writes a ticket by another path                                                     |
| Batch mode mines human steering (AC-126)                         | yes       | yes                   | Mining Record `Steering` and `Findings`                                      | `mine`                               | every human message and answer read; patterns cite two or more sources                      |
| Batch mode reads Run Threads (AC-178)                            | yes       | yes                   | Mining Record `Sources` and `Steering`                                       | `mine`                               | each input run lists its Run Thread or `no Run Thread`; replies cited by index              |
| Edits no skill, `AGENTS.md` or rule (AC-126)                     | yes       | n/a                   | `git status` shows only the run dir                                          | all gates                            | gates write only the run dir and tickets                                                    |
| No retro of a retro (INV-006, second guard)                      | yes       | yes                   | Mining Record `Excluded`                                                     | `mine`                               | retro-sourced sources are excluded with their ticket                                        |
| Done signal (AC-067, AC-068)                                     | yes       | yes                   | `handoff.md` `outcome: done`, `tickets`                                      | `mine`, `write-tickets`              | terminal `done` requires readback or `Findings: none`                                       |
| Idempotent retry                                                 | yes       | yes                   | source key `retro:<goal>:<id>`                                               | `write-tickets`                      | Bug intake reads back an existing source key and writes nothing                             |
| Project batch reads one project (AC-003, AC-054)                 | yes       | yes                   | Mining Record `Entry` and `Excluded`; run dir `retro-batch-<project>-<date>` | `mine`                               | other projects' runs excluded; goal matches the server's `goalFolder`                       |
| Run entry skips memory gates (AC-004)                            | yes       | yes                   | Mining Record `Entry`                                                        | router                               | rules 4 and 5 need a project batch                                                          |
| Memory judged, map changes proposed (AC-008, AC-011)             | yes       | yes                   | Memory section; `workspace-outputs.json`                                     | `judge-memory`                       | every page read; each proposal has a source key or `held` reason                            |
| Reversed decisions become Harness findings (AC-015)              | yes       | yes                   | Mining Record `Findings` pattern `reversed-decision`                         | `judge-memory`                       | each kind with two or more reversals has a finding                                          |
| Precedents proposed through tools, none written (AC-009, AC-010) | yes       | yes                   | Precedents section                                                           | `distil-precedents`                  | each group proposed, rejected with rule id, or a candidate; no precedent item in the record |
| Template or Baseline promotion ticketed (AC-012)                 | yes       | yes                   | finding pattern `precedent-promotion`                                        | `distil-precedents`, `write-tickets` | promotion becomes a Harness finding                                                         |
| Identifiers-only Harness ticket (AC-013, INV-002)                | yes       | yes                   | Findings Record `content: identifiers`; script output                        | `write-tickets`                      | body is exactly `harness-ticket.mjs` output; property test `retro-harness-ticket.test.ts`   |
| Harness project keeps evidence (AC-014)                          | yes       | yes                   | Findings Record `content: evidence`                                          | `write-tickets`                      | Harness-project rows keep cited evidence                                                    |

## State and Topology

| State        | Entry guard                                   | Next                |
| ------------ | --------------------------------------------- | ------------------- |
| unmined      | no Mining Record                              | `mine`              |
| unjudged     | project batch, no complete Memory section     | `judge-memory`      |
| undistilled  | project batch, no complete Precedents section | `distil-precedents` |
| empty        | `Findings: none`                              | terminal `done`     |
| unclassified | a finding without a row                       | `classify`          |
| unwritten    | a row without a read-back ticket              | `write-tickets`     |
| written      | every row read back                           | terminal `done`     |

Graph layer: branch at mine (findings or none) and at classify (Bug or Fog,
harness or project); cycle: every gate re-enters the router, and a partial
write-tickets resumes at the first unwritten row; skip: excluded retro-sourced
sources, an empty Mining Record, `judge-memory` and `distil-precedents` for
a run entry or the global batch; checkpoint: none planned;
`human_steering_required` is the terminal for a `write-backlog` ambiguity.

## Route Matrix

| Scenario                                                                  | Predicted                                   | Derived                                   | Match |
| ------------------------------------------------------------------------- | ------------------------------------------- | ----------------------------------------- | ----- |
| Baseline: new Retrospective Run                                           | `mine`                                      | rule 3                                    | yes   |
| Branch: run entry, no finding                                             | terminal `done`                             | rule 6                                    | yes   |
| Branch: project batch, mine found nothing                                 | `judge-memory`                              | rule 4 before rule 6                      | yes   |
| Branch: global batch with no project                                      | skips memory gates                          | rules 4 and 5 need a project              | yes   |
| Cold resume inside `distil-precedents` (section without `exit: complete`) | `distil-precedents`, keeps recorded answers | rule 5                                    | yes   |
| Repair cycle: one Fog write failed, blocker cleared                       | `write-tickets`                             | rule 8                                    | yes   |
| Human checkpoint                                                          | none planned                                | none                                      | yes   |
| Human steering: two Bugs share one source key                             | terminal `human_steering_required`          | rule 1                                    | yes   |
| Cold resume after `classify` exit                                         | `write-tickets`                             | rule 8 from the Findings Record           | yes   |
| Stale handoff says `done`, one ticket missing                             | `write-tickets`                             | rule 9 fails readback; rule 8             | yes   |
| Contradictory suggested route loses to evidence                           | readback wins                               | Authority 1 over 3                        | yes   |
| Nested executor: remote Retrospective Run in a VM                         | same gates; done signal read by the host    | rules 3-9                                 | yes   |
| Premature completion: handoff `done` before readback                      | not `done`                                  | rule 9 needs readback per row             | yes   |
| Premature completion: project batch `mine` with no finding                | `complete`, not `done`                      | mine exit `done` excludes a project batch | yes   |

## Repair Outcome: Decorator Points (HI split, COL-6672)

Scope: HI split SPEC OUT-001, AC-004, AC-006; grill Q9, Q10, Q40. Core
retro names no host tools: the bootstrap loads Decorator Skills, and the
host reads of `mine`, `judge-memory` and `distil-precedents` fire the new
Extension Points `on-run-threads`, `on-memory-inputs`, `on-map-proposals`,
`on-precedent-candidates` and `on-precedent-proposal`. Without an attachment,
each gate records `no Run Thread`, `memory inputs: none`,
`held: no decorator` or `no precedent source` and exits `complete`. Harness
tickets go to `wearedevpunks/harness-intelligence`. Routing Order is
unchanged.

| Scenario | Predicted route | Derived route | Match |
| --- | --- | --- | --- |
| Project batch, no Decorator Skill | `judge-memory` records `memory inputs: none`, then `distil-precedents` records `no precedent source` | rules 4, 5, then 6 or 7 | yes |
| Project batch with a decorator filling every point | same gates; decorator rows run only at their points | rules 4, 5 | yes |

Validation: `graph-json.mjs check` exits 0 for this skill.
