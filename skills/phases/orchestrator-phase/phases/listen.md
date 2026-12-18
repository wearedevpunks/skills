# Listen

## Entry Guard

Enter only when the router selected this gate: the event is a Track line, a
sibling message, a PR event, a Worker result, or a human reply that the Ledger
Events do not yet hold. Listen is the steady state of the run.

## Inputs

- the current event, with its send time
- the Charter and Ledger, with the Siblings row of a sibling message
- [the Host binding](../references/hosts.md) Relay Envelope, for a line from
  another run
- the live PR state of any PR the event names
- the live state of each live Track, read in this turn before a report

## Actor-Like Gate Boundary

Listen owns turning one event into Ledger state and at most one next action.
It delegates triage of a large batch of lines to a Worker and keeps the
Ledger write.

## Bounded Action

1. **Freshness.** Judge the event by its send time. Before acting on a line
   about a PR, read that PR's current state; an event the current state has
   overtaken is recorded as stale.
2. **Apply by event kind.**
   - **Track line.** Move the Track's state as the line says. On "round
     posted" or an escalated question: add its Rounds row `open`. On "grill
     closed": record it. On "requirements done": unless the human holds it,
     write `delivering` first, then send the Charter's Grill hand-off line to
     the Track; a later "requirements done" for a Track already `delivering`
     changes nothing. On "ready" with a commit: record the
     commit and mark the Track `ready`. On a cross-Track need: send it to the
     owning Track. On an out-of-bounds decision: add it to Decisions and to
     Needs you. A Remote Track's `track-line` through the relay is a Track
     line.
   - **Sibling message.** Read its Relay Envelope and write the Siblings
     row's Last message. An `overlap` line from a run with no row adds the
     row.
     - `overlap`: record the overlap. For a new row, reply `overlap` with this
       run's Tracks in it, and propose an `agreement` for each order the
       overlap needs.
     - `agreement`: a quoted proposal of this run becomes `agreed`. A
       proposal that fits this run's Track graph and Charter is accepted as
       an Autonomous Decision: write it `agreed`, then send the same text
       back. Answer any other proposal with a counter `agreement`.
     - `status`: record it against each agreement and each
       `<sibling-run>/<track>` dependency that it names.
     - `request`: send it as a cross-Track need to the owning Track of this
       run, or add a `proposed` Track; send a `status` line when it lands.
     - a command verb: record it in Events as `rejected_command`; the Tracks
       change nothing.
   - **Start check result.** Started: mark the Track by its phase. Not
     started within 2 minutes: mark it `stalled`, read the thread's error,
     then spawn it again or open an access item.
   - **PR event.** Record checks and review results. A head that moved after
     "ready" returns the Track to `in_review`.
   - **Worker result.** Record it against its Track, Rounds row or
     Needs-you item.
   - **Human reply.** Match it to a Needs-you item by its N-id or its quoted
     line, record the answer, and close the item. An answer to a `decision`
     item goes into `grill.md` Answers in the human's words, by
     [the Grill Desk](../references/grill-desk.md). A scope change updates the
     exit criteria. A hold parks its Track; a release resumes it. A relayed
     "go" counts only when its quoted words are found in the human's own
     messages in the source thread; otherwise it stays open.
3. **Liveness.** Before each report, and for a Track silent past its
   expected next line, read the live state of each live Track (the host's
   live-state read; a Worker reads them when they are many). Give each one
   verdict:
   - `running`: the read shows an active run.
   - `waiting on <what>`: the turn ended and every remaining step of the
     Track's scope waits on someone else: a merge, a reply, access, or a PR
     watch. A Rounds row that is not `relayed` names what the Track waits on:
     the Orchestrator, or that row's `decision` items.
   - `stalled`: the turn ended and a step of its scope can move now. A last
     line that names a next step ("Next: the full PR") is this case. Send
     the Track that step from its brief at once, mark it `stalled` until its
     run starts, and record the restart.
   - `remote`: a Remote Track, whose live state no read reaches; the verdict
     names its newest relayed line and send time. A wait in that line makes
     it `waiting on <what>`; silence past its expected next line makes it
     `stalled`.
4. **Report.** After a change the human must see, send one report.

## Invariants

- One event per turn; the turn ends after the Ledger write.
- Listen answers, merges, ships and verifies nothing itself; the router
  selects those gates from the new state.
- A Human Gate opens only on approval as the skill defines it.
- Every `running` claim in a report comes from a Liveness read in the same
  turn.
- Listen sends Track commands only to Tracks in this run's Tracks table.

## Completion Evidence

- an Events line for the event, with its send time
- the changed Track, Siblings, Needs-you or Decisions rows
- before a report: one Liveness verdict per live Track, and the restart of
  each `stalled` one

## Declared Exits

- `complete` `event_recorded`: the Ledger holds the event and its effect.
- `no-op` `stale_event`: current state has overtaken the event.

## Durable Handoff

Write the changed rows and one Events line through
[the Track Ledger contract](../references/ledger.md).

## Stop Or Router Re-entry

Re-enter [the router](router.md).
