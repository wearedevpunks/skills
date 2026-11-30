---
name: model-checking
description: Run State Assurance on one flow - find Leads, write a `*.proof.ts` or `.tla` Model, and check every Claim with the Model Runner. Use when accepted grill decisions or state-holding code or a diff (flags, statuses, storage, queues, retries, concurrent writers) need a Model, when a Counterexample needs a Pinned Replay, or when Models need a CI gate or a Drift Check.
---

# Model Checking

**State Assurance** finds, models, checks, proves, compares, shows, replays, gates and drift-checks the state behavior of one flow. A **Model** states one flow's state, actions and Claims. A **Claim** is an Invariant (holds in every reachable state) or a Liveness Check (something eventually happens). A **Fairness Assumption** states that an enabled action eventually runs. A Model proves the design, not the code: only its Pinned Replays and its Drift Check reach the code.

## Formats and checker

- `<flow>.proof.ts` is the default format. `<flow>.tla` + `<flow>.cfg` is allowed for a new Model that needs full TLA+. Each Model exists in exactly one format. A Model that imports a `*.table.ts` stays `.proof.ts`.
- everystate `0.4.3` is the only checker. `tsprover@0.0.2` is frozen and only emits TLA+ from a `.proof.ts`; it never gives a verdict. No JVM tool.
- Check only through the **Model Runner**, `scripts/model-runner.mjs` in this skill:

  ```text
  node <this skill>/scripts/model-runner.mjs check [paths] [--json]
  node <this skill>/scripts/model-runner.mjs compare <before> <after> [--json]
  node <this skill>/scripts/model-runner.mjs drift [--json]
  ```

  `check` with no path finds every `*.proof.ts` and every `.tla` with a sibling `.cfg`. Exit 0 means every Claim holds. Exit 1 means at least one Claim failed or did not run: a time limit, an everystate error or a crash is a failure, never a pass. On a failure the report names each failed Claim, lists each trace step with its action name and parameters, and holds a Mermaid **Trace Diagram** of the Counterexample.

## Intakes and the Lead Ledger

A **Lead** is one suspected State Bug with its evidence. Each flow enters through one intake, or both:

- **Decision-first:** build the to-be Model from accepted grill decisions. Enter each `flow-lenses` candidate gap as a Lead.
- **Code-first:** sweep source or a diff with [references/state-bugs.md](references/state-bugs.md). Enter each suspect as a Lead. Read the code and build the as-is Model of the top Leads.

`model-checking` reads code to build the as-is Model; `create-architecture` stays compile-only. When an accepted flow changes existing code, build the as-is Model with the same Claims as the to-be Model, then compare them.

The **Lead Ledger** lists every Lead of one flow and how it closed:

| Lead | Kind | Evidence | Closure | Reference |
| --- | --- | --- | --- | --- |
| L1 | check then act | `jobs.ts:40` reads `status`, `jobs.ts:52` writes it after an `await` | Claim | `statusMatchesOwner` |

- **Lead:** `L1`, `L2`, … in order, per flow.
- **Kind:** one of the nine State Bug kinds in [references/state-bugs.md](references/state-bugs.md).
- **Closure** and **Reference**, exactly one pair:
  - Claim: the Claim name in the Model.
  - source finding: the cited `path:line` sequence.
  - grill question: the Q id.
  - cleared: the blocking `path:line` that you read. It blocks the Lead for every input, including rows, files and config that an earlier version or a migration wrote; without such a line, close the Lead as a Claim, a source finding or a grill question.

Every Lead closes. No Lead is dropped because no Model covers it. An event-order Lead with no trace (a Counterexample or a cited `path:line` sequence) stays a grill question. A flow gets a Model when its Lead Ledger has a Lead that closes as a Claim; the ledger is the trigger.

The caller decides where the ledger lives. A caller that commits files writes `<flow>.leads.md` beside the Model, in the spec folder `models/` during architecture work. A read-only caller puts the same table in its report.

## Authoring

- Scope one Model to one service. Read the service's composition file as the map: state that the service owns becomes a top-level `let`; each dependency wired there stays outside the Model and enters only as an action. When a Claim depends on consumer state (a client cursor, a last seen id), add a ghost variable: a top-level `let` that the consumer's actions change, named with a `ghost` prefix.
- A top-level `let` is a variable. An exported function that changes state is an action. An exported function that returns a boolean is an Invariant; keep a helper unexported so it stays a definition.
- Give every action parameter a finite type: literal unions, `boolean`, enums, records and tuples of these, and `Set` or `Map` of these. `tsprover` rejects `number`, `string` and arrays as parameter types, unless the action starts with a guard that selects the parameter from a set.
- Write each precondition as a guard `if (<condition>) return;` before any change. The guards are the design decisions that the Model checks. Cite each guard on its line: `// cite: <Q id or path:line> <observed|inferred|assumed>`.
- Where the code can run concurrently, model at least two concurrent callers: split the action at each `await` or other boundary where another caller can run, and key per-caller state by a caller id.
- Model one instance per retry, reconnect or timeout attempt, so a late result of one attempt can land after the next attempt starts.
- Mark each action that must eventually run (a job, a retry, a delivery) with `@fair`: its Fairness Assumption. State each Liveness Check as `@leadsTo <target>` on the boolean function that starts it. Without the Fairness Assumption, the checker may stall the action forever, and the Liveness Check fails.
- Bound each counter and queue with a `@constraint` boolean function, so the search ends.
- Open every Model with a scope block comment: `Scope`, `Bounds`, `Assumptions`, `Omitted`, and the optional `Drift: hidden=<N>` line that the Drift Check reads.
- In a `.tla` Model, apply the same decisions: a guard is a conjunct of an action, cited with `\* cite: …`; a Fairness Assumption is `WF_vars(A)`; Invariants and Liveness Checks go in the `.cfg`. Write each action with a parameter as `\E x \in <TypeSet> : A(x)`, with `x \in <stateVar>` inside `A`, so a trace names `A`.
- Run `tsprover --emit <file>` to read the TLA+ of a `.proof.ts` when a result surprises you.

```ts
// documents/hash-refresh.proof.ts
/*
 * Scope: one document; a client save and a background hash job both write `hashed`.
 * Bounds: two contents; at most 3 saves.
 * Assumptions: the queue runs each job once.
 * Omitted: the hash function; storage errors.
 */
type Content = "a" | "b";

let content: Content = "a";
let hashed: Content | null = "a";
let jobs = new Set<Content>();
let saves = 0;

export const save = (next: Content) => {
  if (next === content) return; // cite: Q4 observed
  content = next;
  hashed = null;
  jobs.add(next);
  saves += 1;
};

/** @fair */
export const hashJob = (job: Content) => {
  if (!jobs.has(job)) return;
  jobs.delete(job);
  if (job !== content) return; // cite: documents/hash-job.ts:18 inferred
  hashed = job;
};

export const hashMatchesContent = () => hashed === null || hashed === content;

/** @leadsTo isHashed */
export const isPending = () => hashed === null;
const isHashed = () => hashed !== null;

/** @constraint */
export const boundedSaves = () => saves <= 3;
```

This Model passes with 11 distinct states. Without the guard `if (job !== content) return;`, the Invariant `hashMatchesContent` fails on the trace `save("b")` → `save("a")` → `hashJob("b")`: a stale job writes the hash of old content.

## Stages

The eight stages run in this order: Model, Check, Prove, Compare, Show, Replay, Gate, Drift. Run only the stages that your caller names.

1. **Model.** Run the intake, fill the Lead Ledger, and write the Model under **Authoring**. Done when every Lead has a ledger row, each writer of shared state is an action, and each Lead that a Model can decide is a Claim.
2. **Check.** Run `model-runner.mjs check <Model>`. A failed Claim is a design fault: return it to the caller with the Claim name and its Trace Diagram, unless the Model differs from the accepted design (to-be) or the code (as-is); then correct the Model and check again. Done when the check exits 0 with the distinct state count, or the caller has each failed Claim and its Trace Diagram.
3. **Prove.** Give each Claim a [Sensitivity Proof](../tdd/sensitivity.md) with a hand-made Mutant:

   | Format | Invariant Mutant | Liveness Check Mutant |
   | --- | --- | --- |
   | `.proof.ts` | remove one guard | remove one `@fair` |
   | `.tla` | remove one guard conjunct | remove one `WF_vars(A)` |

   A Mutant that passes with the same distinct state count as the Model is unreachable: widen the bounds or add an actor until the guarded case is reachable, then prove again. The Prove report lists every guard without `cite:` and every citation tagged inferred or assumed: the Claims hold in the Model, and these conditions are not confirmed. Done when each Claim fails on its Mutant, holds again after the revert, and the report has both lists.
4. **Compare.** Run `model-runner.mjs compare <before> <after>` on two Models with the same Claims: as-is ↔ to-be, base ↔ head, or bug ↔ fix. Keep the bounds the same in both Models. Done when each Claim that fails in either Model is labelled fixed, still broken, or broken by the change.
5. **Show.** Put the Trace Diagram from the Model Runner report where a human reads the failure: the grill question, the pull request comment, or the wiki page. Done when each reported failure carries its Trace Diagram.
6. **Replay.** Turn each Counterexample into a [Pinned Replay](../tdd/properties.md): map each trace action, with its parameters from the Model Runner report, to one command of a stateful Property, in trace order. Drive public entrypoints and assert observable effects. Done when every trace action has exactly one command and the Pinned Replay runs as an example test.
7. **Gate.** Commit each Model and wire CI under **Commit and CI**. Done when `check:models` exits 0 on the committed Models and CI runs it.
8. **Drift.** Check Recorded Runs of the code against the Model under [references/drift-check.md](references/drift-check.md). Done when `model-runner.mjs drift` reports every Recorded Run of the flow.

Before you return, every Lead in the Lead Ledger has a Closure and a Reference.

## Commit and CI

An architecture Model is a draft in the spec folder `models/`. One plan task moves each Model and its `<flow>.leads.md` beside the code that it models, `<feature-or-service>/<flow>.proof.ts` (or `.tla` + `.cfg`), and wires the gate in the same change:

- Add the exact devDependencies `"everystate": "0.4.3"` and `"tsprover": "0.0.2"`.
- Add the package script `"check:models": "node <relative path to repo root>/.agents/skills/model-checking/scripts/model-runner.mjs check ."`, the same in single-package and workspace repositories.
- CI runs `check:models`; exit 1 fails the build. Wire the Drift Check under [references/drift-check.md](references/drift-check.md).
- An everystate pin bump reruns, in the same change, every Sensitivity Proof and the regression script (`apps/cli/scripts/model-runner-corpus.mjs` in HI).
- The type check stays on for `*.proof.ts`. When a managed lint rule fires on a Model, add an ignore for that rule scoped to `**/*.proof.ts`.
