# Run State

Each Bug entry or standalone run keeps its durable state in one **run dir**.
The scoped entry has no run dir: it returns a Debugging Result to its caller,
and the caller records it.

| Entry | Run dir |
| --- | --- |
| Bug entry | `.devpunks/delivery/<bug key>/`, the ticket key in lower case, such as `.devpunks/delivery/col-123/` |
| Standalone | `.devpunks/debugging/<slug>/`, a slug of the symptom |

A Bug Run uses the delivery folder because the run's caller reads every run's
done signal from `.devpunks/delivery/<goal>/handoff.md`; the Bug key is the
goal.

## Files

- `triage.md`: the **Triage Record**, written by [triage](../phases/triage.md):
  the Bug's scope, the blind research report path and revision, the Lead
  Ledger or the State Assurance skip line, the linked work, the route, the
  escalation item that decided it, and the `write-backlog` readback of each
  ticket write.
- `evidence.md`: the **evidence record**: reproduction status with cited
  evidence, the evidence matrix (each hypothesis `confirmed`, `rejected` or
  `inconclusive` with cited log lines, commands or test output), the root
  cause, the fix, and the before and after verification.
- `models/`: the as-is Model that the State Inventory wrote during triage.
- `handoff.md`: the Debugging Handoff below.

## Debugging Handoff

Every gate exit overwrites `handoff.md` before it re-enters the router. A
`# Debugging Handoff` heading, then one `field: value` line per field, in this
order:

```text
entry: bug | standalone
bug: <ticket key and URL> | none
gate: <graph.json gate id where the run now stands>
phase: <graph.json gate id of the gate that exited>
outcome: complete | blocked | skipped | done | human_steering_required
route: close | fix | product_decision | question | none
pull_request: <URL> | none
next_action:
blocker: <exact blocker> | none
autonomous_decisions: <each decision, out-of-bounds first> | none
```

`gate`, `phase`, `outcome` and `blocker` have the meaning of the
`delivery-phase` Delivery Handoff, so one reader reads both. `outcome: done`
is the done signal of a run that ends without a pull request: the close,
product-decision and question routes write it at their last exit. The fix
route writes `done` after the ship gate verifies the shipped fix.

The handoff is lower authority than the ticket, the pull request and the
files it points to. A field that current evidence contradicts loses, and the
next exit rewrites it.

The fix route commits the run dir with the fix. The other routes leave it in
the working tree, where the run's caller reads it.

## Debugging Result

The scoped entry returns this to its caller and writes no file:

- **Caller:** `delivery-phase` or `review-phase`, with the failure that
  started the entry
- **Evidence matrix:** hypotheses, status, and cited evidence
- **Root cause:** confirmed cause, or why none is proven
- **Changes:** the bounded patch, or none
- **Verification:** commands or scenarios rerun, with before and after results
- **Exit:** `fixed`, `blocked`, or `escalate` with the escalation item and its
  evidence
