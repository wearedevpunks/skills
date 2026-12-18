# Closeout Phase

Use this phase when spec, plan, implementation, review, debugging if needed,
docs ingest or no-op, and validation are complete.

## Checks

- Require a valid Pass Report for this delivery (`review.mjs status` reports
  `pass_count` of at least 1) before any other check. A missing one returns to
  [review.md](review.md); only a Pass Report from `review-phase` counts as Code
  Review.
- After review and docs ingest or its verified no-op, create the final path-limited commit
  from delivery-owned paths. Preserve unrelated dirty user
  files and exclude them from staging.
- Compare the trees. When the final tree differs from the pre-review candidate,
  rerun every required release classification and exact-tree provider proof against
  the final commit. A failed required proof returns to repair through
  [failure continuity](../references/failure-continuity.md); a proof
  unavailable for missing access selects [human steering](human-steering.md).
- Push the final commit, then await its CI result and report it per check. When
  the project has no full-suite CI or CI runs no E2E, run the one local broad run
  instead, covering only what CI lacks, and report it as a local broad run.
  `implement-spec`'s `references/validation-scope.md` owns this policy.
- Once that CI result and exact-tree proof pass, hand over each Touched
  Repository's delivery PR:
  1. Read `gh pr view --json body,isDraft,author,state,reviewRequests`.
  2. Resolve `$pr` and regenerate its Managed Region from final evidence:
     Verification, Runtime Validation, UI Evidence Links, CI per check, and
     the Pass Report route and open findings. Then write the
     [Autonomous Decisions Block](#autonomous-decisions-block) above it. Write
     the body with `gh pr edit --body-file`.
  3. When the PR is open and a draft, run `gh pr ready`.
  4. Request review from the Directing Human, the person who asked for the
     change, with `gh pr edit --add-reviewer <login>` when their login is
     known and differs from the PR author; otherwise name the Directing Human
     as merge reviewer in the report and ask nothing. An
     [Orchestrated Track](../SKILL.md#orchestrated-track) skips this request.
  5. Read back: the Managed Region and Autonomous Decisions Block bytes match,
     `isDraft` is false, and the
     review request is present when step 4 ran.
  6. In `provider-task` mode, record on every linked Task through
     `write-backlog`'s delivery-status branch the pull request state `ready`
     and the step 4 outcome: the requested reviewer, or the named Directing
     Human when no request was sent. Read it back.
  7. Fire the [`on-progress`](router.md#extension-points) Extension Point
     for the PR-ready checkpoint; with no attachment, it records nothing.

  A write that fails for missing access selects
  [human steering](human-steering.md); repair any other failed write and rerun
  from step 1. Merge stays with the human, or with the Orchestrator of an
  [Orchestrated Track](../SKILL.md#orchestrated-track).
- After exact-tree proof passes, route final directly observed delivery facts
  through `write-backlog`'s
  [delivery-status branch](../../write-backlog/references/delivery-status.md).
  Close provider work and the
  goal only when their acceptance conditions pass. Fog completion additionally
  requires production evidence for every accepted resulting Story and Task.
- Summarize goal outcome and remaining blockers.
- Report phase path actually taken; do not imply skipped phases ran.
- Report validation commands, browser checks, smoke tests, or manual scenarios,
  labelled focused, CI, or local broad run. Focused checks never report as a
  full-suite pass.
- Tear down the delivery's Owned Stack through owned cleanup, then run the
  test-resource sweep. `implement-spec`'s `references/validation-scope.md` owns
  both.
- Report review result and whether findings remain.
- Report debugging result or explicit skip reason.
- Report docs ingest result or explicit no-op reason.
- For UI changes, verify the `$pr` Evidence section, or the PR-ready handoff when no PR exists, carries the durable before/after `UI Evidence` links.

## Autonomous Decisions Block

Delivery owns this block; `$pr` owns only its Managed Region. Write the block
first in the PR body, above the Managed Region, between
`<!-- hi:autonomous-decisions:start -->` and
`<!-- hi:autonomous-decisions:end -->`; rewrite only those bytes on each
refresh. With no Autonomous Decision, write `Autonomous Decisions: none`
between the markers.

```markdown
<!-- hi:autonomous-decisions:start -->
## ⚠️ Autonomous Decisions

> [!CAUTION]
> This PR carries <n> decisions taken without the human; <k> are OUTSIDE
> ACCEPTED BOUNDS. Review each one before merge. Full records:
> <link to each decisions file>.

| Bounds | ID | Summary |
| --- | --- | --- |
| **OUT-OF-BOUNDS** | AD-<runId>-<n> | <one plain line> |
| in-bounds | AD-<runId>-<n> | <one plain line> |
<!-- hi:autonomous-decisions:data [<one JSON record per row this run took with a descriptor>] -->
<!-- hi:autonomous-decisions:end -->
```

List one row per record the PR adds to `.devpunks/delivery/*/decisions.md`
files, by the
[decision record rules](../../on-question/references/decision-records.md#id-and-summary-elsewhere),
out-of-bounds rows first. This covers the decisions of earlier runs in the
Run Chain.

- **ID:** the record's Autonomous Decision ID
  ([ID](../../on-question/references/decision-records.md#id)). Every row has
  one.
- **Data comment:** `[]`. A Decorator Skill attached at `after-gate closeout`
  may rewrite it by its own record rules.

## PR Watch

The PR is part of delivery state: a push does not finish delivery. Watch each
open delivery PR at its current head commit. A draft can start no CI and no
reviewers, so the watch starts once the handover marks the PR ready for review.

1. Read the current head's state: required checks (pending, failed or passed);
   reviews and comments from every external reviewer, bots such as Greptile,
   CodeRabbit or Vercel Agent Review and humans; mergeability and its
   blockers, such as conflicts, required approvals and branch protection. Use
   the host's PR-watch capability when it has one; otherwise poll with bounded
   backoff.
2. Fix each valid finding and failed check as accepted repair (see
   [Accepted Repair Continuity](#accepted-repair-continuity)), then commit and
   push. Record a reason on each finding you reject or defer.
3. A new head resets the watch: rerun the Checks above against it, then return
   to step 1.
4. Stop when the head is mergeable, when only the human can clear what remains,
   or when the polling bound runs out. Report `mergeable`, `not mergeable` or
   `pending` with the reason: the open checks, open findings or named blocker.

Delivery never merges; the human merges, or the Orchestrator of an
[Orchestrated Track](../SKILL.md#orchestrated-track) after its `ready` line.

## Accepted Repair Continuity

Follow [review.md](review.md) for Focused Repair Validation, affected Verification
reruns and risk-triggered second-pass eligibility. Preserve the opening
`pass_report` and consumed repair run IDs. On failure, use
[bounded diagnosis and scope custody](../references/failure-continuity.md).

## Output

Return a concise delivery report. It opens with the Autonomous Decisions
block before any other line: `⚠️ AUTONOMOUS DECISIONS: <n> taken, <k> outside
accepted bounds`, then each out-of-bounds decision (question, answer,
evidence, how to reverse it), then each in-bounds one. With none, it opens
with `Autonomous Decisions: none`. Then report:

- goal
- current phase state
- artifacts touched
- validation
- review
- debugging
- docs ingest
- tracker or PR state, with the PR handover readback and the PR Watch report
- UI Evidence state when user-visible UI changed
- exit: done, blocked, or split into follow-up

Emit the [common Phase Result](../references/context-continuity.md#common-phase-result)
with pointers to this completion evidence. Write it to the
[Delivery Handoff file](../references/phase-handoff.md#delivery-handoff-file).
Continue only in Full Delivery;
otherwise stop at the requested boundary.
