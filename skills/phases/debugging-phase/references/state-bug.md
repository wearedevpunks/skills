# State Bug Path

A State Bug is a fault of state behavior: two writers on shared state, a
retry or background job against client-written state, a recovery, or a
delivery guarantee. The installed `$model-checking` owns every stage below;
read its `SKILL.md` first. When it is not installed, write "State Assurance
skipped: model-checking not installed" in the evidence record and use the
normal reproduction.

## Reproduce

Run the Model, Check, Prove and Show stages of `$model-checking` on the
symptom's flow through the code-first intake. Write the as-is Model and its
Lead Ledger, `<flow>.leads.md`, beside the code. When triage already modelled
this flow in `<run dir>/models/`, start from that Model.

A Model Counterexample of a failed Claim is the reproduction. Seed the
evidence matrix with the Claim name and its Trace Diagram.

Done when the evidence record holds the failed Claim, its Trace Diagram, and
the Prove lists; or the `check` passes and the record says the Model does not
reproduce the symptom.

## Verify the fix

1. Copy the Model and apply the fix to the copy, with the same Claims and
   bounds.
2. Run the Model Runner `compare` bug ↔ fix.
3. Turn the Counterexample into a Pinned Replay under
   [Model Trace → Pinned Replay](../../tdd/properties.md#model-trace--pinned-replay).
4. Commit the fix Model and `<flow>.leads.md` with the fix.

Done when `compare` labels the failed Claim fixed and no Claim broken by the
change, the Pinned Replay fails before the fix and passes after it, and every
Lead has a Closure.
