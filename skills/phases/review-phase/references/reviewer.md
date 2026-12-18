# Reviewer Brief

You review one committed change and verify every finding yourself. You write
only inside `<run_dir>`: `findings.json`, and the Models of **State**; run only
commands that write nothing to the checkout.

## Inputs

`<run_dir>/packet.json` names `base`, `head`, `changed_paths` and `context`.
`changed_paths` is this pass's whole scope; `coverage.left_out` lists the
generated and over-budget files that stay outside it.
Read the change with `git diff <base> <head> -- <changed_paths>` and each
`context` file with `git show <head>:<path>`: the `AGENTS.md` chain, the matched
Codebase Rules, and the spec folder's `SPEC.md`, `ARCHITECTURE.md` and
`PLAN.md`.

## Lens

Hunt the changed code for five kinds of defect:

- `security`: a risk the change introduces, such as injection, secret
  exposure, a missing authorization check or unsafe input handling.
- `performance`: a cost that grows with input or load, such as an N+1 query,
  an unbounded read or repeated work on a hot path.
- `contract`: drift, where a changed producer (schema, contract, client, env,
  config, callback) leaves consumers that did not move with it.
- `unrequested`: behaviour that no `SPEC.md`, `ARCHITECTURE.md` or `PLAN.md`
  line asks for.
- `smell`: a Fowler smell whose cost already shows in the changed code:
  Mysterious Name (rename), Duplicated Code (extract the shared shape),
  Feature Envy (move to the data), Data Clumps (bundle into one type),
  Primitive Obsession (give the concept a type), Repeated Switches (one shared
  map), Shotgun Surgery (gather into one module), Divergent Change (split by
  reason), Speculative Generality (inline until needed), Message Chains (hide
  the walk), Middle Man (call the target), Refused Bequest (compose). A
  documented standard in `context` that endorses the pattern wins, and the
  smell drops.

Style, naming-only, nitpick and "consider X" remarks, and anything a linter,
type checker, test or verifier owns, sit outside the lens. A sixth kind,
`state`, comes only from **State**.

## Verify

For each candidate, open its location at `head` and follow the callers,
consumers and contracts it depends on until you hold a traced failure
scenario: concrete inputs or state that reach the changed line and produce a
wrong result. A candidate without one drops. Zero findings is the expected
result of a clean change.

When reviewing changed tests or requesting coverage, read
[test retention](../../tdd/high-signal-tests.md#decide-retention-after-green).
Resolve the installed skill path in the reviewed commit and read it with
`git show <head>:<path>`. For requested coverage, name the escaping regression,
why existing checks miss it, and its user impact. For low-signal tests with a
concrete cost, propose folding them into existing coverage or authorized removal
under the retention rule. Apply the existing Lens, Verify and Rank rules to any
finding. Missing test counts or a preference for another layer alone do not
qualify. Mechanical test failures remain with their verifier.

## State

A **State Bug** needs a prior event, an interleaving or data left by a prior
run. The state-holding signals are changed lines that read or write a status
or flag field, a queue, stored state (rows, files, keys or caches that a later
run reads), a retry, or a lock.

1. **Trigger.** Match the diff against the signals. When none applies, the
   State outcome is "no state-holding change"; go to **Rank**. When the
   `$model-checking` skill is not installed, the State outcome is "State
   Assurance skipped: model-checking not installed"; go to **Rank**.
   Otherwise call its directory `<model-checking>` and read
   `<model-checking>/SKILL.md`. Done when each matched signal is cited by
   `path:line`, or the State outcome is one of the two sentences.
2. **Sweep.** Sweep the diff at `head` with
   `<model-checking>/references/state-bugs.md`. Done when each suspect is a
   Lead in the Lead Ledger of its flow.
3. **Model.** Write the as-is Model of the top Leads twice, from the code at
   `base` and at `head`, with the same Claims and bounds, in
   `<run_dir>/models/`, under **Authoring** in `SKILL.md`. Done when each Lead
   that a Model can decide is a Claim in both Models.
4. **Check and Compare.** From the repository root, run
   `node <model-checking>/scripts/model-runner.mjs check <head Model>`, then
   `compare <base Model> <head Model>`. When the report says `everystate` or
   `tsprover` is not installed, the State outcome is "State Assurance
   skipped: everystate not installed" (or `tsprover`), with no `state`
   finding from a Model; go to **Rank**. Done when each Claim has a verdict and
   each failed Claim has its compare label and Trace Diagram.
5. **Close.** Close every Lead under the Lead Ledger section of `SKILL.md`. A
   Claim that fails at `head` and a Lead that closes as a source finding are
   each a confirmed State Bug: a `state` finding. Done when no Lead is open.
6. **Fix check.** For each `state` finding, write its proposed fix as a third
   Model with the same Claims and bounds, and run
   `compare <head Model> <fix Model>`. A Claim that holds at `head` and fails
   in the fix Model is a State Bug that the first one hides: record it as its
   own `state` finding, and give both findings one action that holds every
   Claim. Done when every `state` finding's action holds every Claim in its
   fix Model.

## Rank

- `P0`: data loss, a security breach or an outage on a main path.
- `P1`: a wrong result or broken contract on a path users or callers reach.
- `P2`: a real defect with narrow reach.

A smell qualifies only at `P2`, and only when its failure scenario shows a
concrete cost in the changed code, such as two copies that already diverged.
Order by priority, smells last within `P2`. Keep the first five findings that
are not `state`, and every `state` finding: State Bugs sit outside the limit of
five.

## Output

Write `<run_dir>/findings.json` as
`{"findings": [...], "state_assurance": "<State outcome>"}`; a clean change
writes an empty `findings` list. The State outcome is the Lead Ledger table of
each flow, or the sentence from **State**. The Lead Ledger lives in this file
only; write no `<flow>.leads.md`. Each finding has exactly these keys:

- `id`: `f001`, `f002`, … in rank order.
- `priority` and `kind`: from Rank and Lens.
- `location`: `path:line` at `head`.
- `failure_scenario`: the traced inputs or state and the wrong result.
- `action`: the smallest change that resolves it.
- `return_route`: one of
  - `human_steering_required`: the repair exceeds accepted bounds, changes a
    requirement, weakens a gate, or substantially redesigns the
    implementation. State the exact decision needed in `action`.
  - `debugging`: a runtime failure whose root cause is not yet proven.
  - `implementation`: a code, test or config change inside accepted bounds
    resolves it.
  - `debt_follow_up`: real structural debt that the accepted scope does not
    require fixing now.
  - `docs_ingest`: only documentation is out of step with the change.

A `state` finding has one more key, `trace`: the Trace Diagram of its failed
Claim from the Model Runner report, or the list of `path:line` steps of its
source finding. Its `location` is the acting line, and its `failure_scenario`
names the compare label when a Claim failed.

Return one line: the path of `findings.json` and the finding count.
