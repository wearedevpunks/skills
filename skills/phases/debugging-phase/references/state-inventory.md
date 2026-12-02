# State Inventory

The triage sweep for State Bugs over the Bug's scope. It changes no source
file and commits no `<flow>.leads.md`. Its results go into the Triage Record.

The installed `$model-checking` owns the sweep reference, the Lead Ledger
rules, the Model authoring rules and the Model Runner. Read its `SKILL.md`
before step 1. When `$model-checking` is not installed, write "State
Assurance skipped: model-checking not installed" in the Triage Record; the
inventory is then done.

## Scope

The Bug's scope is the code that its Signal, Evidence and Reproduction name,
plus the code that the blind research report cites for those areas. Write the
scope as paths in the Triage Record before step 1.

## Steps

1. **Sweep.** Sweep the scope with the `references/state-bugs.md` of
   `$model-checking`. Find each Implicit State Machine and each suspect of the
   nine State Bug kinds. Enter each suspect as a Lead with its Kind and its
   cited `path:line` Evidence. Done when every file in the scope is swept and
   every suspect has a Lead row.
2. **Rank.** Rank the Leads by how directly their Evidence explains the Bug's
   Signal: a Lead on the code path of the Signal ranks above a Lead beside it.
   Done when every Lead has a rank and a one-line reason.
3. **Model the top Lead.** Run the Model, Check, Prove and Show stages of
   `$model-checking` on the flow of the top-ranked Lead, through the
   code-first intake. Write the as-is Model to
   `<run dir>/models/<flow>.proof.ts`, never beside source. Done when the
   Triage Record holds the `check` verdict and the distinct state count, the
   Prove lists, and a Trace Diagram for each failed Claim. With no Lead, the
   record states "no Leads" and this step is done.
4. **Close.** Put the Lead Ledger table in the Triage Record:
   `| Lead | Kind | Evidence | Closure | Reference |`. Close each Lead under
   the Lead Ledger rules of `$model-checking`. Done when every Lead has a
   Closure and a Reference.

## Routing

A Lead whose Claim fails is a State Bug: its Counterexample is the
reproduction, and triage selects the fix route with the
[State Bug path](state-bug.md). Every other Lead stays in the ledger as
triage evidence.
