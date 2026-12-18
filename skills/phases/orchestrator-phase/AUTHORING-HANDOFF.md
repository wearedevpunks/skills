# Orchestrator Phase Graph Authoring Handoff

This is the graph-authoring record for the `write-graph-based-skills` Create
run on `orchestrator-phase`. It is separate from the runtime Track Ledger
defined in [references/ledger.md](references/ledger.md).

Authority: the closed grill in the source repository,
`apps/wiki/content/docs/project/grilling/orchestrator-phase-grill-log.md`
(Q1–Q48 and the R6 module decisions), its status file and brainstorm brief.

Test references are source-repository provenance; reproduce with
`node --test tests/orchestrator-phase-graph.contract.test.mjs`.

## Qualify Outcome

Phase: qualify

Status: complete

Scope: one long-lived AFK Orchestrator over many Track threads; event-driven,
resumable from files.

Artifacts: obligation map below.

| Obligation | Mandatory | Survives interruption | Evidence artifact | Owner | Audit criterion |
| --- | --- | --- | --- | --- | --- |
| Never block on a question tool | yes | yes | SKILL.md AFK | every gate | no gate or brief asks; test checks the ban |
| Route every intake (orchestrate, solo, adopt, Worker) | yes | yes | Ledger Decisions | intake | one decision per request |
| Charter written and shown | yes | yes | `charter.md` | charter | every contract section filled |
| Track graph with dependencies | yes | yes | Ledger Tracks | split | no cycle |
| Every Track briefed and start-checked | yes | yes | Ledger Tracks, Start check result | spawn, listen | `spawned` then started or `stalled` |
| Delivery starts once | yes | yes | Ledger state written first | listen | repeat "grill closed" is a no-op |
| Only the reported commit merges, squash | yes | yes | merge commit per Track | merge | head equals reported commit |
| Human Gates hold only their own work | yes | yes | Needs-you items | merge, ship | gated work waits; others move |
| No overlapping deploys per target | yes | yes | guard output | ship | guard run before each deploy |
| Landing verified on the live target | yes | yes | Worker verdict | verify | one of three methods recorded |
| Go solo and reopen | yes | yes | Ledger Run state | intake, settle, solo, reopen | invariant evidence recorded |
| Host tools named only in the Host binding | yes | n/a | `references/hosts.md` | skill | test greps every other file |
| Command only own Tracks (INV-003) | yes | yes | Siblings rows, Events `rejected_command` | intake, listen, merge, ship, settle | no command verb goes to a sibling run or its Track |
| Merge and deploy only when agreements hold | yes | yes | Siblings Agreements, `status` lines | merge, ship | agreement check before each merge or deploy |
| Ledger names the current gate | yes | yes | Run section Current gate | every gate | `graph.json` gate id written at gate entry |

Domain state: graph authoring selected; no direct-composition exception.

Next suggested route: model-state.

Blockers: none

Resume identity: none

## State Model Outcome

Phase: model-state

Status: complete

Scope: run states `open`, `solo`, `closed`; Track states and side states in
the Ledger contract; gates Intake, Charter, Split, Spawn, Listen, Merge,
Ship, Verify, Settle, Solo, Reopen.

Artifacts: `references/ledger.md` state list; `phases/router.md`.

Validation: every Track state has exactly one gate that moves it forward;
Listen is the steady state and the only event consumer.

Domain state: graph layer: Listen ⇄ Merge, Ship, Verify (repair cycle:
verification failure returns the Track to `delivering`); Settle → Solo (skip
path); Solo → Reopen (re-entry); human checkpoint is the `gated` Needs-you
item; human steering terminal only when every live Track waits on access.

Next suggested route: define-authority.

Blockers: none

Resume identity: none

## Authority Outcome

Phase: define-authority

Status: complete

Scope: current event, then Ledger and Charter with live PR and deploy state,
then the latest Events line, then any suggested route. Tie-break: newest send
time; otherwise blocked `ledger_conflict`.

Artifacts: `phases/router.md` Inputs And Authority.

Domain state: Track lines are judged by send time, never arrival order.

Next suggested route: write-router.

Blockers: none

Resume identity: none

## Router And Phases Outcome

Phase: write-router, write-phases

Status: complete

Scope: `SKILL.md` bootstrap; `phases/router.md` with 16 precedence rows;
eleven flat gates, each with the nine gate sections in order.

Artifacts: `SKILL.md`, `phases/*.md`.

Validation: every router row names one flat gate or one terminal,
checkpoint or blocked outcome; every gate links its Durable Handoff to the
Track Ledger contract.

Next suggested route: define-handoffs.

Blockers: none

Resume identity: none

## Handoff Outcome

Phase: define-handoffs

Status: complete

Scope: the Track Ledger is the runtime handoff: one Events line per gate exit,
section rows for state; the Charter holds rules.

Artifacts: `references/ledger.md`, `references/charter.md`.

Next suggested route: verify-disclosure.

Blockers: none

Resume identity: none

## Disclosure Outcome

Phase: verify-disclosure

Status: complete

Validation: a turn loads `SKILL.md`, the router, the Ledger and Charter
contracts, and one gate; the brief, report and Host binding load only from the
gates that use them.

Next suggested route: test-routes.

Blockers: none

Resume identity: none

## Route Matrix

| Scenario | Predicted route | Derived route | Match | Repair if mismatch |
| --- | --- | --- | --- | --- |
| Baseline path | intake → charter → split → spawn → listen → merge → ship → verify → settle | rows 4, 8, 9, 10, 11, 12, 13, 14, 15 | Yes | |
| Branch path: work fits one scope | intake → solo | rows 4, 7 | Yes | |
| Repair cycle: verification fails | verify → listen → merge (new ready) | `verification_failed` sends the defect; the Track's next "ready" enters rows 11, 12 | Yes | |
| Human checkpoint: functional PR | merge `gated`; human reply → listen → merge | rows 12, 11, 12 | Yes | |
| Human steering terminal | every live Track waits on access | row 1 terminal until the reply supplies access | Yes | |
| Cold resume | router from Ledger and Charter only | rows 4–16 need no transcript | Yes | |
| Stale, out-of-scope or invalid artifact | a "ready" line whose PR head moved | Listen `stale_event` or `in_review`; merge waits | Yes | |
| Contradictory suggested route loses to evidence | Events `next: ship`, Track still `ready` | row 12 merge | Yes | |
| Nested executor substitution | a Worker runs the Start check or the verification | the gate keeps the verdict and Ledger write | Yes | |
| Premature completion rejected by terminal guard | close the run with a Track `shipped` | row 14 verify before Settle closes the run | Yes | |

## Audit Outcome

Phase: audit

Status: complete

Validation: every mandatory obligation maps to a gate and an evidence
artifact; every exit writes the Ledger; `human_steering_required` keeps its
terminal and resumption condition; `node --test
tests/orchestrator-phase-graph.contract.test.mjs` passes.

Next suggested route: none

Blockers: none

Resume identity: none

## Repair Outcome: Siblings and Host Binding

Phase: repair (router, intake, listen, merge, ship, spawn, split, settle)

Status: complete

Scope: sibling Orchestrator Runs (no Orchestrator Run commands another's
Tracks) and the remote host binding.

Artifacts: `SKILL.md` Siblings; `references/ledger.md` Current gate,
Siblings, agreement check, sibling `Depends on`, Remote Track Thread;
`references/hosts.md` remote host binding, relay Capability, Relay Envelope and
command verbs; `references/track-brief.md`; `references/report.md`;
`graph.json` regenerated.

Validation: `node apps/cli/skills/agnostic/docs/write-graph-based-skills/scripts/graph-json.mjs check apps/cli/skills/phases/orchestrator-phase`
exits 0; host tool names occur only in `references/hosts.md`.

| Scenario | Predicted route | Derived route | Match |
| --- | --- | --- | --- |
| Request names an overlapping live Orchestrator Run | intake writes the Siblings row, sends `overlap` | row 4 | Yes |
| Sibling `overlap` or `agreement` line | listen records it, answers or accepts | row 11 | Yes |
| Ready Track whose agreement does not hold | merge `waiting_agreement`; the sibling's `status` line → listen → merge | rows 12, 11, 12 | Yes |
| Landed Track whose deploy agreement does not hold | ship `waiting_agreement` | row 13 | Yes |
| Sibling sends a command verb | listen records `rejected_command`; no Track moves | row 11 | Yes |
| Remote Track adopt on a remote host | spawn sends `brief` through the relay; its `track-line` lines → listen | rows 10, 11 | Yes |

Next suggested route: none

Blockers: none

Resume identity: none

## Repair Outcome: Grill Desk

Trigger: one full-cycle run (2026-12-05) grilled 13
requirements Tracks in parallel. The human answered about 50 decision items
out of about 575 questions; the Orchestrator closed the rest by digest,
cross-Track consistency calls, Amendments and L3 authority. The skill had no
home for that work: Tracks asked the human in their own threads, answers lived
only in the transcript, and one human-owned round went unseen.

Artifacts: `phases/answer.md` (new gate); `phases/router.md` row 12 and the
`on-question` and `on-checkpoint` firing points; `phases/listen.md` (round
lines, `requirements done` hand-off, `decision` answers, Rounds liveness);
`phases/settle.md` (Fold); `references/grill-desk.md` (new);
`references/ledger.md` (Rounds, `decision` kind, `shaping` scope);
`references/charter.md` (Grill section); `references/report.md`;
`references/track-brief.md`; `SKILL.md` (Grill Desk, fourth human wait);
`graph.json` regenerated. Sibling skills: `on-question` (Orchestrated mode,
ranked first), `requirements-grill` (Orchestrated Track map, round file),
`requirements-phase` (Orchestrated Track lines, own folder, no PR).

Decisions (human, 2026-12-10): a Track question escalates to the Orchestrator,
which picks the path; Orchestrated outranks Decorated; amendments live in
`grill.md` during the run and fold into their Source through a Track PR; one
`answer` gate above `merge`; the desk is on by default; digests stay in chat;
`shaping` stays, with Rounds rows; the Orchestrator confirms closure when every
human-altitude question came from the human.

Validation: `node apps/cli/skills/agnostic/docs/write-graph-based-skills/scripts/graph-json.mjs check`
exits 0 for this skill, `requirements-phase` and `requirements-grill`;
`check-decorator` exits 0 for each Decorator Skill of that time.

| Scenario | Predicted route | Derived route | Match |
| --- | --- | --- | --- |
| Track line `round posted` | listen adds a Rounds row `open`; answer runs cluster Workers, exits `classifying` | rows 11, 12 | Yes |
| Worker result for a `classifying` row | listen records it; answer settles, asks or relays | rows 11, 12 | Yes |
| Only Orchestrator-owned questions in the round | answer writes Answers and relays, exits `relayed` | row 12 | Yes |
| A human-owned `judgement` question | answer opens a `decision` item, reports, exits `asked` | row 12 | Yes |
| Human answers every `decision` item of a row | listen records the answers; answer writes Amendments, relays | rows 11, 12 | Yes |
| Track line `requirements done` | listen writes `delivering`, sends the Charter hand-off line | row 11 | Yes |
| Last requirements Track nears settle with unfolded Amendments | settle sends the Fold need | row 16 | Yes |

Next suggested route: none

Blockers: none

Resume identity: none

