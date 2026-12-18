# Router Phase

Choose one next phase from current durable authority.

1. Apply [context continuity](../references/context-continuity.md): select
   trigger-specific instructions, validate required pointers and warm/cold mode.
   A cold route first reads the goal's
   [Delivery Handoff file](../references/phase-handoff.md#delivery-handoff-file)
   when it exists; its `gate` is the expected route and its pointers name the
   authority to recheck. Steps 2–9 decide; current evidence wins over the file.
   A failed resolution emits the common Phase Result and blocks its action.
2. Preserve terminal `human_steering_required` until its recorded access is
   present. New missing-access evidence selects
   [human-steering.md](human-steering.md); every other boundary takes an
   out-of-bounds [Autonomous Decision](../SKILL.md#afk).
3. Before any dependent dispatch, require the
   [Architecture/SPEC Pair Complete gate](../references/artifact-state.md#architecturespec-pair-complete)
   for every delivery, including existing, resumed and local work. Missing,
   stale or conflicting architecture/spec proof routes the exact gap to
   Requirements Phase / `requirements-grill` before review, repair, debug,
   implementation or closeout can resume. Preserve committed Pass Reports.
4. For failed tasks or repair evidence, apply
   [failure continuity](../references/failure-continuity.md). Independent eligible
   work continues through the implementation owner's gates.
5. Read `pass_count` from the [review-phase](../../review-phase/SKILL.md)
   `scripts/review.mjs status --goal <goal_dir>` and durable active repair state
   separately from current evidence freshness. Review due, an active review run,
   an unrouted Pass Report, or a budget decision selects [review.md](review.md),
   the sole delivery review-transition authority. It validates bounds before the
   pass budget.
   Resume `debug_active` through [debug.md](debug.md), `repair_active` through
   [implement.md](implement.md), and debt capture through [review.md](review.md).
   Route legacy `focused_validation` to its recorded implementation/debugging
   owner and `clean_handoff` to remaining docs or closeout after checking proof.
   Reuse recorded run IDs and debt keys; a resume cannot consume them twice.
6. Before planning, require the pair's agent-ready `SPEC.md` with verified remote
   retention and its current Write Backlog result through the
   [Backlog Projection Complete gate](../references/artifact-state.md#backlog-projection-complete).
   Missing, stale or contradictory required proof selects [spec.md](spec.md),
   which routes the exact gap to Requirements Phase before planning; Requirements
   Phase owns every artifact up to the retained plan. Valid current proof proceeds without a new approval gate;
   optional Finder context is passed only when supplied, never manufactured.
7. Require the retained execution plan through the
   [Plan Complete gate](../references/artifact-state.md#plan-complete). A
   missing or stale plan selects [spec.md](spec.md), which routes it to
   Requirements Phase; delivery creates no plan. Incomplete plan work or
   invalidated implementation evidence selects [implement.md](implement.md).
8. Every completed implementation selects [review.md](review.md) until a valid
   Pass Report covers this delivery. No delivery
   reaches docs ingest or closeout without one. `review-phase` runs every
   Code Review; phases and workers reach Code Review only through it.
   Accepted repair follows that same transition authority's Focused Repair
   Validation and risk-triggered second-pass rules. Passing ordinary focused
   checks proceed without automatically reopening Code Review.
9. Remaining docs-affecting work selects [docs-ingest.md](docs-ingest.md), otherwise
   [closeout.md](closeout.md). A fresh completed closeout needs no repeated mutation.
   An open delivery PR keeps closeout active until its
   [PR Watch](closeout.md#pr-watch) reports for the current head.

**Ticket live state.** In `provider-task` mode, every phase records each
[Delivery Checkpoint](../../write-backlog/references/delivery-status.md#delivery-checkpoints)
it passes through `write-backlog`'s delivery-status branch, with exact
readback, before its exit. On every entry, the router reads back the linked
Tasks first; a stale ticket gets its missing fact recorded before any phase is
selected.

Read only the selected phase. Each exit emits the common Phase Result and
writes it to the Delivery Handoff file. Full Delivery re-enters here; other
modes stop at the requested boundary. An unclear goal takes its recommended
reading as an out-of-bounds [Autonomous Decision](../SKILL.md#afk).

Same-goal revision, resume, rebase, commit, retry and handoff keep the goal's
Pass Reports, so its pass count persists. Only an explicitly new delivery goal
with new accepted bounds starts a new `reviews/` folder and count.

## Extension Points

| Point           | Fires at                                                                                                                                        | Evidence passed                                                                                                       |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `on-question`   | a pending question in a gate or inner step, before the local AFK action settles it as an Autonomous Decision; the router's unclear-goal reading | the question, its recommended answer and evidence; the Delivery Handoff `autonomous_decisions`                        |
| `on-checkpoint` | none                                                                                                                                            | none                                                                                                                  |
| `on-terminal`   | terminal `human_steering_required`; `closeout` exit `done`                                                                                      | the common Phase Result in the Delivery Handoff file; the closeout report; the PR with its Autonomous Decisions Block |
| `on-progress`   | each delivery checkpoint: in `implement`, each task start, Task Gate pass and block; in `closeout`, the PR-ready handover (step 7) | the plan tasks with their states (`todo`, `active`, `done`, `blocked`); the request's newest Round diagram `grilling/<topic>-rounds/r<N>.html` (highest `N`) and the pushed commit of its last change; what changed since the last checkpoint |
