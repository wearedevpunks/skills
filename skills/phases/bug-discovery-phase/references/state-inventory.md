# State Inventory

The inventory step finds State Bugs that ClawPatch does not look for. Run it
after ClawPatch discovery, over the same bounded scope, and write its results
into the same report. It changes no source file and commits no file.

The installed `$model-checking` owns the sweep reference, the Lead Ledger
rules, the Model authoring rules and the Model Runner. Read its `SKILL.md`
before step 1.

## Steps

1. **Sweep.** Sweep the bounded scope with the `references/state-bugs.md` of
   `$model-checking`. Find each Implicit State Machine and each suspect of the
   nine State Bug kinds. Enter each suspect as a Lead with its Kind and its
   cited `path:line` Evidence. Done when every file in the scope is swept and
   every suspect has a Lead row.
2. **Score.** Score each Lead `0-10` with the **Scoring And Routing** rules of
   [REFERENCE.md](../REFERENCE.md), in the same ranked list as the ClawPatch
   findings. A Lead has no ClawPatch severity or `clawpatch next` result: mark
   those rationale items `n/a` and score from its Kind, its Evidence and branch
   relevance. Done when every Lead has a score, a rationale and a route.
3. **Model the top-ranked Lead.** Run the Model, Check, Prove and Show stages
   of `$model-checking` on the flow of the top-ranked Lead, through the
   code-first intake. Write the as-is Model to
   `<state dir>/models/<flow>.proof.ts`, never beside source. Done when the
   report holds the `check` verdict and the distinct state count, the Prove
   lists, and a Trace Diagram for each failed Claim. With no Lead, the report
   states "no Leads" and this step is done.
4. **Close.** Put the Lead Ledger table in the report:
   `| Lead | Kind | Evidence | Closure | Reference |`. Close each Lead under the
   Lead Ledger rules of `$model-checking`. Commit no `<flow>.leads.md`. Done
   when every Lead has a Closure and a Reference.

## Routing

A failed Claim is runtime-suspected evidence: route its Lead to
`$debugging-phase`, whose reproduction step uses the Counterexample. A Lead
that closes as a source finding follows the same `0-10` routing as a ClawPatch
finding.
