# Authoring Handoff: debugging-phase

Phase: audit
Status: complete
Scope: Convert the linear `debugging-phase` into a graph-based phase with Bug
triage (SPEC AC-025 to AC-031, OUT-004); the State Inventory moves into
triage.
Artifacts: `SKILL.md`, `phases/router.md`, eight gates, `references/`,
`graph.json`.
Validation: `node <write-graph-based-skills>/scripts/graph-json.mjs check apps/cli/skills/phases/debugging-phase` exits 0.
Domain state: no open authoring obligation.
Next suggested route: none.
Blockers: none.
Resume identity: none.

## Obligation Map

| Obligation | Mandatory | Survives interruption | Evidence artifact | Owner | Audit criterion |
| --- | --- | --- | --- | --- | --- |
| Triage before any fix (AC-025) | yes | yes | Triage Record | `triage` | router selects `triage` for every Bug entry without a route |
| Exactly one route (AC-026) | yes | yes | Triage Record route row | `triage` | the route table is first-match; each route has one gate |
| Shared escalation criteria (AC-027) | yes | n/a | `references/escalation-criteria.md` | `triage`, `diagnose` | both gates and `retro-phase` link one file |
| State Bug path (AC-028) | yes | yes | evidence record, `<flow>.leads.md` | `reproduce`, `fix` | `references/state-bug.md` holds Model, Check, Prove, Show, `compare`, Pinned Replay |
| Writeback through `write-backlog` (AC-029) | yes | yes | ticket readback | `triage`, `close`, `answer`, `escalate`, `ship` | no gate writes a ticket by another path |
| Scoped entry (AC-030) | yes | caller-owned | Debugging Result | router | scoped entry selects only the fix path and ends `returned` |
| Done signal for runs without a pull request | yes | yes | `handoff.md` `outcome: done` | `close`, `answer`, `escalate`, `ship` | router terminal `done` requires ticket readback |

## State and Topology

| State | Entry guard | Next |
| --- | --- | --- |
| untriaged | Bug entry, no route | `triage` |
| routed | Triage Record route | `close`, `answer`, `escalate`, fix path |
| unreproduced | fix path, no reproduction status | `reproduce` |
| undiagnosed | reproduction status, no confirmed cause | `diagnose` |
| caused | confirmed cause | `fix`, or `escalate` / `human_steering_required` / `returned` by criteria |
| fixed | verified fix | `ship` (Bug), `fixed` (standalone), `returned` (scoped) |
| finished | handoff `done` with matching readback | terminal `done` |

Graph layer: branch at triage (four routes) and at the cause (criteria);
cycle: every gate re-enters the router; skip: scoped and standalone entries
skip triage and ship; checkpoint: none planned; `human_steering_required` is
the terminal for standalone bounds and escalation.

## Route Matrix

| Scenario | Predicted | Derived | Match |
| --- | --- | --- | --- |
| Baseline: new Bug ticket | `triage` | rule 4 | yes |
| Branch: triage route `question` | `answer` | rule 7 | yes |
| Repair cycle: fix rerun still fails | `fix` (no verified fix) | rule 12 | yes |
| Human checkpoint | none planned | none | yes |
| Human steering: standalone cause escalates | terminal `human_steering_required` | rule 11 | yes |
| Cold resume after `reproduce` exit | `diagnose` | rule 10 from evidence record | yes |
| Stale handoff says `done`, ticket still open | not `done`; the route gate again | rule 5 fails readback; rules 6-8 | yes |
| Contradictory suggested route loses to evidence | evidence record wins | Authority 2 over 3 | yes |
| Nested executor: `delivery-phase` scoped entry | fix path, then `returned` | rules 9-12, 16 | yes |
| Premature completion: ship before merge verified | `ship` again | rule 5 needs `done` and readback | yes |
