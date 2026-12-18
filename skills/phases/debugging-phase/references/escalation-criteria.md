# Escalation Criteria

One finding goes one way: **fix** it automatically, or **escalate** it as a
Fog for Human Intake. `debugging-phase` triage and `retro-phase` read this
file; neither keeps its own copy.

- `debugging-phase` applies it to a real, new Bug: fix selects the fix route;
  escalate selects the product-decision route. It applies it again when
  diagnosis proves a cause.
- `retro-phase` applies it to each finding: fix writes a Bug; escalate writes
  a Fog.

## Fix

A finding is **mechanical or obvious** when every item holds:

1. The wanted behavior is known: an accepted spec, a contract, a test, the
   docs, or the behavior before a regression states it.
2. One owning surface holds the change, and no public contract, schema,
   generated client, or other surface must move with it.
3. A focused test or reproduction proves it fixed.
4. Nobody has to choose between two acceptable behaviors.

## Escalate

A finding is **structural** when any item holds:

1. It changes accepted product behavior or requirements, or needs a product
   decision between options.
2. It changes a public contract, schema, data model, or deployment topology,
   or it moves across surfaces.
3. It changes a skill, an `AGENTS.md` or `CLAUDE.md`, or a Codebase Rule.
4. It changes architecture: module boundaries, ownership, or a seam.

## Tie-break

When the evidence supports neither side, escalate. Record the item number that
decided, with its evidence, in the caller's record.
