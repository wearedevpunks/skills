# Ship

Take a verified Bug fix to its Environment Target and verify it there.

## Guard

Bug entry, the evidence record holds a verified fix, and the handoff outcome
is not `done`.

## Inputs

- the evidence record and the Triage Record
- the Bug ticket

## Steps

1. **Pull request.** Commit the fix, its tests, and the run dir in one
   path-limited commit. Open one pull request with `$pr`; its body links the
   Bug and holds the before and after evidence. Send `$write-backlog` triage
   writeback for this exact Bug: link the pull request. Done when the
   readback shows the link.
2. **Merge.** When the pull request is merged into the Environment Target,
   go to step 3. Otherwise hand the human the `$review-phase <base..head>`
   command for the pull request and stop here with `complete`. A Decorator
   Skill that merges attaches at `after-gate ship`; the next ship entry then
   finds the merge.
3. **Verify.** After the post-merge pipelines pass, rerun the reproduction
   against the Environment Target. Done when the evidence record shows it
   passes there.
4. **Close.** Send `$write-backlog` triage writeback for this exact Bug: a
   comment with the shipped verification, then close the Bug. Done when the
   readback shows the comment and the closed status.

## Declared Exits

- `done`: the fix is merged, verified on the Environment Target, and the Bug
  is closed.
- `complete`: the pull request is open and the review command is handed to
  the human.
- `blocked`: a post-merge pipeline or a `write-backlog` write fails; the
  record names it.

Write the [Debugging Handoff](../references/run-state.md#debugging-handoff)
with `phase: ship`, `route: fix` and the pull request URL, then re-enter the
router.
