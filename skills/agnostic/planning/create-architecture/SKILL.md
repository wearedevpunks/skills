---
name: create-architecture
description: Compile closed requirements-grill decisions into ARCHITECTURE.md before create-spec. Use for a new delivery or to refresh architecture after its sources change.
---

# Create Architecture

Compile a source-attributed explanation of the whole system. Every delivery
needs this artifact. The flow is `requirements-grill -> create-architecture ->
create-spec -> write-backlog`; `SPEC.md` need not exist to run this compiler.

## Steps

1. Read [artifact-contract.md](references/artifact-contract.md) for source
   readiness, authority, freshness, retention, and handoff. Read the grill status
   first, then the durable log. Reconcile stable question IDs, explicit
   supersession, and the current glossary. Read referenced evidence and routed
   learnings needed to establish the accepted scope. When the accepted scope
   changes existing code, ground its current behavior with the installed
   `$parallel-research` blind mode: write the questions from the accepted
   decisions, keep the grill on the coordinator side, and record the blind
   report as observed current behavior evidence; each `not found` item stays
   an explicit unknown. Stop with the contract's atomic
   `architecture-not-ready` result when material inputs are unresolved.
2. Resolve the planning surface and capability folder through
   [create-spec's folder-naming.md](../create-spec/references/folder-naming.md).
   Use `ARCHITECTURE.md` in that folder, applying the same identity and collision
   rules. Reserve the future sibling `SPEC.md` path without requiring or
   fabricating the file. Reuse an existing artifact only for the same capability.
3. Resolve and invoke the installed `$flow-lenses` skill on the accepted
   bounded flow. Trace intake, state, control, feedback, recovery, and handoff
   across linked abstraction levels. Account for every lens in its Flow Lenses
   with evidence, an explicit unknown, or a justified not-applicable result. Its
   candidate gaps remain candidates. Return each material gap to
   `requirements-grill` with its Altitude through the contract; compilation
   cannot accept a new mechanism or guarantee.
4. Resolve the installed `$model-checking` skill; when it is absent, write
   "State Assurance skipped: model-checking not installed", remove the
   template's **Models** section and continue. Otherwise run its Model, Check,
   Prove, Compare and Show stages on each accepted flow that matches its
   trigger:
   - Build the to-be Model in `<spec-folder>/models/<flow>.proof.ts`. Enter
     each step 3 candidate gap of the flow as a Lead in its Lead Ledger,
     `<spec-folder>/models/<flow>.leads.md`.
   - When the flow changes existing code, have `model-checking` read the code
     and build the as-is Model with the same Claims; this skill reads no code.
     Run the Model Runner `compare` as-is ↔ to-be.
   - Check each Model with the Model Runner `check`. A Claim that fails in the
     as-is Model only is the defect the change fixes.

   On a Claim that fails in the to-be Model, return the contract's
   `architecture-not-ready` result with the Claim name and its Trace Diagram as
   an L2 compile gap. On a pass, record its **Models** row. Done when each
   triggered flow has a passing to-be Model with a Sensitivity Proof per Claim
   and a Lead Ledger whose every Lead has a Closure, or a returned Trace
   Diagram; or no flow matches the trigger and the **Models** section is
   removed.
5. Compile a complete candidate using
   [ARCHITECTURE-TEMPLATE.md](assets/ARCHITECTURE-TEMPLATE.md). Start with actors,
   purpose, capability boundary, and canonical terms. Connect owners,
   authoritative state, entrypoints, critical flows, interfaces, dependencies,
   recovery, and observable completion across levels. Preserve every accepted
   detail through the contract's decision coverage; place accepted L3 Modules
   decisions in the template's **Modules and Interfaces** section. Assign stable
   block and flow selectors under the contract's **Spec traceability** rules;
   preserve exact grill entry
   anchors. Before SPEC exists, leave spec-code mapping explicitly pending.
   Explain how each low-level choice supports a system constraint; keep unknowns
   and parked work visible.
6. Resolve and invoke the installed `$show-me` skill to put the smallest useful
   views **inside the document**: a system map and applicable flow, state, or
   sequence views, each answering a distinct question. Use Mermaid for component,
   data, and control relationships; use pseudocode or shallow call/file trees
   when clearer. Place a short causal conclusion and question/evidence anchors
   beside each view. Preserve source labels, uncertainty, ownership, and order.
   Write context before detail in ASD-STE100 Simplified Technical English, keeping
   exact accepted glossary terms and technical identifiers.
7. Check the complete candidate against the contract before replacing the
   canonical artifact. Resolve relative links and selectors, cover every accepted
   detail, and check each visual against its sources. Validate Mermaid with an available
   parser or renderer; record what ran and any unavailable check. A syntax defect
   needs correction; unavailable rendering must remain a stated limitation.
   Remove template instructions and empty optional sections.
8. Save the complete artifact and apply
   [create-spec's wiki-bookkeeping.md](../create-spec/references/wiki-bookkeeping.md)
   to this artifact: use the architecture title, `ARCHITECTURE.md` path, and
   `Compiled` status in the existing planning indexes, applicable metadata, and
   maintained log. Before a spec exists, record only the architecture link.
   Preserve existing spec entries and unrelated work.
9. Follow the contract's path-limited retention and byte-verification procedure.
   Return its handoff only after retention succeeds. `create-spec` consumes that
   handoff next and completes spec-code mapping under the same contract before
   retaining the final pair. This skill performs no backlog/provider writes.
