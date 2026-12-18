# Requirements Router

Load this file on every invocation and re-entry. Recompute one route from
current evidence; transcript continuity and a recorded route suggestion are
never required.

## Inputs

- the input contract of [`SKILL.md`](../SKILL.md#inputs), and whether the run
  is standalone, inside delivery, or an Orchestrated Track
- the [Requirements Handoff](#requirements-handoff) of the goal, when it
  exists (standalone only)
- the matching `requirements-grill` status, then its log
- the retained `ARCHITECTURE.md`, `SPEC.md` and `PLAN.md` of the spec folder,
  with their retained blob URLs
- lane outputs: the spec draft, the `planning-discovery` report, the backlog
  destination proof, and the Write Backlog result with its provider readback
- the user's current message

## Authority

1. Current direct evidence: the user's current message, repository files and
   commits, provider readback, and whether each retained blob URL resolves
   matching bytes.
2. Fresh workflow-native artifacts: the grill status and log, the retained
   architecture, spec and plan, the lane outputs, and the Write Backlog
   result.
3. The committed Requirements Handoff.
4. Its `next_action`, as a suggestion only.

Evidence counts only when it is in scope (this goal and spec folder; for
Finder context, only the resolved Fog graph), fresh, and valid. An artifact is
stale when a source identity it binds (grill status and log, architecture,
spec, Write Backlog result) changed after it was produced. It is invalid when
its file is missing or its retained blob URL resolves no matching bytes. A
lower source that a higher source contradicts loses; the next gate exit
rewrites it.

`spec-written` evidence is a current `SPEC.md` that binds the final identity
of the enriched architecture, a complete Spec traceability mapping in that
architecture, both retained blob URLs verified, and the spec commit pushed or
explicitly retained. For plan-only input, the supplied current retained pair
is that evidence. A plan-only request that changes accepted architecture
decisions is direct input, and its change is a returned gap for `grill`.

## Route Precedence

Evaluate top to bottom and return the first matching row. Return only its one
output.

| Priority | Current evidence | Output |
| --- | --- | --- |
| 1 | The handoff outcome is `human_steering_required` and current user direction does not resolve the recorded decision | terminal `human_steering_required` |
| 2 | No input contract applies: the direct scope is unbounded, the Finder context resolves to no Fog graph or to several, or plan-only input lacks a current retained pair or Write Backlog result. Inside delivery, the recommended reading is an Autonomous Decision; then evaluate again | blocked `requirements_input_unclear` |
| 3 | The latest gate exit is blocked and current evidence adds nothing that resolves its blocker | the recorded blocked `architecture_not_ready`, `spec_not_ready`, or `backlog_blocked` |
| 4 | The latest `grill` exit is a checkpoint and current evidence holds no reply to it | checkpoint `grill_reply_required` |
| 5 | Input is not plan-only, and no matching grill status exists, its `Closure` line is not `closed R<N>`, its confirmation is not `confirmed`, current evidence holds the user's reply to a pending grill checkpoint, or `returned_gaps` names an unresolved decision | [grill.md](grill.md) |
| 6 | The grill is closed and confirmed, `spec-written` evidence is absent, and a lane output is missing or stale: the retained architecture, the spec draft, or the discovery result | [compile.md](compile.md) |
| 7 | `architecture-written` for the current grill status and log, a spec draft and discovery result exist, and `spec-written` evidence is absent | [spec-join.md](spec-join.md) |
| 8 | `spec-written` evidence exists and the projection lanes have not returned for that spec identity | [projection.md](projection.md) |
| 9 | The projection lanes returned and no verified retained `PLAN.md` exists for that spec identity and Write Backlog result | [plan-join.md](plan-join.md) |
| 10 | A verified retained plan exists and no Requirements result was returned for the current identities | [result.md](result.md) |
| 11 | The Requirements result was returned for the current identities | terminal `requirements_complete` |

## Router Outputs

- terminal: `human_steering_required` restates the recorded decision and its
  evidence; `requirements_complete` restates the Requirements result.
- checkpoint: restate the pending grill question, confirmation or closure
  request, then stop for the user's reply.
- blocked: name the missing evidence or the exact blocked delta, then stop.
- gate: load exactly that flat phase file; sibling gates stay out of context.

An Orchestrated Track sends its stop line by
[Orchestrated Track](../SKILL.md#orchestrated-track).

## Extension Points

| Point | Fires at | Evidence passed |
|---|---|---|
| `on-question` | a gate holds a question that current evidence cannot settle: each `requirements-grill` question in `grill`, each `create-plan` question in `projection` and `plan-join`, and a missing provider projection boundary in `projection` | the question with its recommendation, the gate, the grill status and log, and the handoff fields |
| `on-checkpoint` | the router returns checkpoint `grill_reply_required` | the pending grill question, confirmation or closure request, and the grill status and log |
| `on-terminal` | the `result` gate exit, where the router returns terminal `requirements_complete` | the Requirements result: the retained architecture, specification and plan with their identities and verified blob URLs, the Write Backlog result, and the residual delta |

## Requirements Handoff

A standalone run keeps one file, `.devpunks/delivery/<goal>/handoff.md`.
`<goal>` is the goal the brief names, else the topic of the grill status file.
Inside delivery this phase writes no handoff
([Inside Delivery](../SKILL.md#inside-delivery)).

Every gate exit overwrites the file before it re-enters the router: a
`# Requirements Handoff` heading, then one `field: value` line per field, in
this order. A field with several values puts each value on its own `  - `
line under the field.

```text
goal: <goal>
input: direct | plan-only | finder-context
gate: <graph.json gate id where the run now stands>
phase: <graph.json gate id of the gate that exited>
outcome: complete | checkpoint | blocked | human_steering_required
context_pointers: grill status and log, architecture, spec draft, discovery report, spec, Write Backlog result, plan; each with its identity, or none
returned_gaps: <each gap and its owner> | none
next_action:
blocker: <exact blocker or blocked delta> | none
autonomous_decisions: <each decision, out-of-bounds first> | none
```

`gate`, `phase`, `outcome` and `blocker` have the meaning of the
`delivery-phase` Delivery Handoff, so one reader reads both. `gate` is the
gate the next route selects, else `phase`. The file stays in the working tree
until a commit of the run stages it.
