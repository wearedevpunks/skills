# Fix

Fix only the proven cause and verify it against the reproduction.

## Guard

Fix path, the evidence record holds one `confirmed` cause whose criteria
result is `fix`, and no verified fix.

## Inputs

- the evidence record: reproduction, matrix, confirmed cause
- the run's bounds: scoped entry, the caller's delivery scope; Bug and
  standalone entries, the Bug's scope or the reported behavior

## Steps

1. Make the smallest bounded patch that addresses the confirmed evidence.
   Remove every change made for a rejected hypothesis.
2. Rerun the reproduction: the failing check, focused test, browser path,
   CLI command or manual scenario. Compare before and after evidence. Record
   failures outside the reported behavior as unrelated, with evidence; they
   need no baseline run.
3. When the fixed bug breaks a rule that matches a
   [Property Pattern](../../tdd/properties.md#property-patterns), add a
   property whose [Sensitivity Proof](../../tdd/sensitivity.md) reverts the
   fix as the Mutant. In a scoped entry from `delivery-phase`, the rule also
   gets a [Spec Invariant](../../create-spec/assets/SPEC-TEMPLATE.md) row in
   `SPEC.md`.
4. For a State Bug, run **Verify the fix** of the
   [State Bug path](../references/state-bug.md).
5. Run the `$debug-agent` Cleanup to remove instrumentation, then the
   test-resource sweep from `implement-spec`'s
   `references/validation-scope.md`. It removes only orphans, so a delivery's
   Owned Stack stays up.

Done when the evidence record shows the reproduction fails before the patch
and passes after it, each added property has its Sensitivity Proof, a State
Bug meets the State Bug path's done condition, and no instrumentation is left.

## Declared Exits

- `complete`: the fix is verified. Hand off review by entry:
  - scoped entry: return the [Debugging Result](../references/run-state.md#debugging-result)
    to the caller; this phase opens no review pass and no pull request;
  - standalone: hand the human the `$review-phase <commit-or-range>` command
    naming the commit or `base..head` range that holds the fix;
  - Bug entry: the ship gate opens the pull request.
- `blocked`: the patch needs a change outside the run's bounds, or the
  verification cannot run; the record names it.

Bug and standalone entries write the
[Debugging Handoff](../references/run-state.md#debugging-handoff) with
`phase: fix`. Then re-enter the router.
