---
name: design-phase
description: Routes product design work from brand identity through a design system, optional image compositions, and quality-checked variant rounds in the real app to committed Design-Owned UI Code, backlog linkage, and a delivery handoff.
disable-model-invocation: true
---

# Design Phase

A Durable Workflow Graph. It turns brand evidence into UI code that lives on
the real route, passes the Quality Gate, and is committed by Promote.
`delivery-phase` then adds logic and data to that code.

## Bootstrap

1. Load [the design router](phases/router.md) on every invocation and resume,
   including direct entry into any gate.
2. **Decorators** ([Decorator Skills](../write-graph-based-skills/references/authoring-contract.md#decorator-skills)).
   Read `decorators` from the design handoff (on entry: from the prompt). For
   each decorator, load its `SKILL.md`, then its
   `references/design-phase.md`, and write
   `decorators: <decorator>[, <decorator>]` in the design handoff. A named
   decorator that is not installed stops the run at entry as missing access.
   No `decorators` entry: run the core skill.
3. Recompute the route from durable evidence and the design handoff; the
   transcript is never required.
4. Load exactly the one gate the router selects, or return its single
   terminal, checkpoint, or blocked outcome.
5. After the gate writes its durable outcome, stop or re-enter this bootstrap.

The router is the sole route authority. Gate files own executable work and
every child-skill activation. The user stops the run at the brand and verdict
checkpoints, and at the compose checkpoint in composition mode `images`.
