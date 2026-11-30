---
name: debugging-phase
description: >-
  Runs a standalone runtime-evidence debugging phase, or a scoped debugging
  phase inside delivery when validation or review finds runtime failure. Use
  when the user reports broken behavior, failing smoke checks, logs,
  recordings, runtime symptoms, or asks to debug a delivery-scoped failure.
---

# Debugging Phase

## Contract

- **Role:** public runtime-evidence phase
- **Entrypoint type:** standalone public skill, or inner phase of `delivery-phase`
- **Standalone inputs:** user-reported broken behavior, failing smoke checks, logs, recordings, runtime symptoms
- **Delivery-internal inputs:** `implement-spec` validation failure or `review-phase` runtime failure
- **Wraps:** `$verify-behavior`, `$debug-agent`, optional readonly `$parallel-research`, bounded fixes, focused tests or scenario reruns, review handoff
- **Owns:** evidence matrices, cited log references, hypothesis status, fix verification
- **Exit conditions:** bug fixed, concrete blocker proven, or `human_steering_required`; inside AFK `delivery-phase`, see [Inside AFK Delivery](#inside-afk-delivery)

## Use When

- Runtime behavior is broken, flaky, slow, or inconsistent.
- Smoke checks, browser checks, CLI checks, recordings, or logs show a failure.
- A delivery run hits a runtime failure during validation or review.
- The user asks for evidence-backed debugging instead of code-only inspection.

## Do Not Use When

- The work is pure planning, requirements discovery, or design.
- The failure is already proven and only needs implementation inside an active spec plan.
- The request is only static code review with no runtime symptom.

## Workflow

1. **Classify entry.**
   - Standalone: record the broken behavior, artifact links/paths, reproduction command or manual scenario, expected behavior, and observed behavior.
   - Delivery-internal: cite the validation or review failure that triggered debugging and the delivery scope it belongs to.
   - Scan relevant routed learning artifacts for prior bugs, known edge cases, prevention notes, or domain behavior before forming hypotheses.
2. **Set bounds.**
   - Define owned files, systems, and scenarios.
   - For delivery-internal debugging, patch only inside the active delivery scope.
   - Standalone: if the next action exceeds these bounds, retain the evidence and required
     decision; return `human_steering_required` and stop. Inside AFK
     `delivery-phase`, follow [Inside AFK Delivery](#inside-afk-delivery).
3. **Reproduce visible behavior.**
   - Before forming hypotheses or starting fix work, run `$verify-behavior` in
     `reproduce` mode when the reported behavior is visibly exercisable.
   - Seed the evidence matrix with the reproduction status and cited evidence.
   - A blocked reproduction is evidence of the blocker, not false confirmation
     that the failure occurred or disappeared.
   - For a State Bug symptom, resolve the installed `$model-checking`; when it
     is absent, write "State Assurance skipped: model-checking not installed".
     Otherwise run its Model, Check, Prove and Show stages on the symptom's
     flow through the code-first intake. Write the as-is Model and its Lead
     Ledger, `<flow>.leads.md`, beside the code. A Model Counterexample of a
     failed Claim is the reproduction: seed the evidence matrix with the Claim
     name and its Trace Diagram.
4. **Run `$debug-agent`.**
   - Build 3-5 hypotheses.
   - Instrument or inspect with runtime evidence.
   - Keep an evidence matrix with each hypothesis marked `confirmed`, `rejected`, or `inconclusive`.
   - Cite log lines, recordings, commands, test output, or scenario evidence for every status.
   - Test each hypothesis at the cheapest Verification Tier that can decide it:
     saved receipts and pure helpers first, then a focused reproduction on the
     Owned Stack. Before another expensive run, state its New Discriminator and
     confirm the Observation Manifest covers it; when the same observation is
     missing again, revise the diagnostic plan instead of rerunning; a
     `PLAN.md` replacement routes to `requirements-phase`. `implement-spec`'s
     `references/validation-scope.md` owns these rules.
   - Use `$show-me` to present the evidence matrix before selecting a cause or
     fix. The visual explains the comparison; cited evidence and statuses remain
     authoritative.
5. **Optionally run readonly `$parallel-research`.**
   - Use for independent hypotheses, unfamiliar subsystems, logs, docs, or prior-art inspection.
   - Synthesize findings before fixing.
6. **Fix only proven causes.**
   - Make the smallest bounded patch that addresses confirmed evidence.
   - Remove speculative changes from rejected hypotheses.
   - Keep debug instrumentation until `$debug-agent` Cleanup removes it.
7. **Verify.**
   - Rerun the failing smoke check, focused test, browser path, CLI command, or manual scenario.
   - Record failures outside the reported behavior as unrelated, with evidence;
     they need no baseline run.
   - Compare before/after evidence.
   - When the fixed bug breaks a rule that matches a
     [Property Pattern](../tdd/properties.md#property-patterns), the fix adds a
     property whose [Sensitivity Proof](../tdd/sensitivity.md) reverts the fix
     as the Mutant. In delivery-internal mode, the rule also gets a
     [Spec Invariant](../create-spec/assets/SPEC-TEMPLATE.md) row in `SPEC.md`;
     a standalone fix stops at the property.
   - For a State Bug reproduced by a Model Counterexample in step 3: apply the
     fix to a copy of the Model with the same Claims and bounds, and run the
     Model Runner `compare` bug ↔ fix. Turn the Counterexample into a Pinned
     Replay under [Model Trace → Pinned Replay](../tdd/properties.md#model-trace--pinned-replay).
     Commit the fix Model and `<flow>.leads.md` with the fix. Done when
     `compare` labels the failed Claim fixed and no Claim broken by the change,
     the Pinned Replay fails before the fix and passes after it, and every
     Lead has a Closure.
   - Hand off review by entry mode:
     - Delivery-internal: return the repair to `delivery-phase` for Focused
       Repair Validation; this phase opens no review pass.
     - Standalone: hand the human the `$review-phase <commit-or-range>`
       command naming the commit or `base..head` range that holds the fix.
8. **Exit.**
   - Before any exit report, run the test-resource sweep from
     `implement-spec`'s `references/validation-scope.md`. It removes only
     orphans, so a delivery's Owned Stack stays up.
   - Fixed: report cause, patch, verification, and residual risk.
   - Blocked: report the concrete blocker and the missing artifact/access/action.
   - Human steering: return `human_steering_required` with the retained decision record.
   - Inside AFK `delivery-phase`, both exits follow
     [Inside AFK Delivery](#inside-afk-delivery).

## Inside AFK Delivery

Inside AFK `delivery-phase`, every pending question or human decision is an
[Autonomous Decision](../delivery-phase/SKILL.md#afk); record each one in the
Phase Result's `changed_facts`.

- **Next action exceeds bounds:** take an out-of-bounds Autonomous Decision and
  continue.
- **Blocker other than access:** take an Autonomous Decision per delivery's
  [failure continuity](../delivery-phase/references/failure-continuity.md):
  another approach, debt capture or a narrower scope.
- **`human_steering_required`:** return it only for missing access
  (credentials, permissions or an unreachable provider), with the
  missing-access record.
- **`$debug-agent` (vendored; apply these instead of its user steps):** write
  and run the reproduction yourself (`$verify-behavior` `reproduce` on the
  Owned Stack, or a script); rerun it yourself to verify; read the log after
  your own run and rerun on an empty log; report a logging server that fails
  to start to the caller as the exact blocker. Ask the user nothing.

## Parallel Rules

`debugging-phase` may run with `parallel: true` or `parallel: false`.

- `parallel: false`: one thread owns hypotheses, instrumentation, fix, verification, and review handoff.
- `parallel: true`: fan out readonly research for independent hypotheses only.
- Disjoint worker fixes are allowed only after the cause is proven and file ownership is explicit.
- Never let parallel workers make speculative fixes against unproven hypotheses.
- Merge worker findings into one evidence matrix before deciding on a patch.
- In delivery-internal mode, parallel workers must stay inside the delivery scope unless assigned readonly investigation.

## Output Contract

Return a concise debugging report with:

- **Mode:** standalone or delivery-internal; `parallel: true|false`
- **Input artifacts:** reports, logs, recordings, checks, or symptoms used
- **Evidence matrix:** hypotheses, status, and cited evidence
- **Root cause:** confirmed cause or why none is proven
- **Changes:** bounded patch summary, or none if blocked/out of scope
- **Verification:** commands/scenarios rerun and result
- **Exit:** fixed, blocked, or `human_steering_required` (inside AFK `delivery-phase`: missing access only)
