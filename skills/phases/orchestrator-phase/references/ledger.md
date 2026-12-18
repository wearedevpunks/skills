# Track Ledger Contract

`.orchestrator/<run>/ledger.md` is the run's durable state. The router reads
it on every turn; every gate exit writes it. Write the Ledger before the
action it records, so a repeated event finds the new state and changes
nothing.

## Sections

### Run

- Run: `<slug>-<yyyy-mm-dd>`; in a decorated run, the run id its Decorator
  Skill names
- Orchestrator: thread link
- Home project: path
- State: `open` | `solo` | `closed`
- Current gate: `<gate>` at `<time>`

Current gate is the `graph.json` gate id of the gate that runs now. Each gate
writes its id and entry time here before its Bounded Action; its Events line
closes it. When the newest Events line holds that gate's exit, the run is
between gates and waits for the next event.

### Exit Criteria

A checklist of what must be true to close the run. The Orchestrator updates
it when the human changes scope; it is the run's only goal.

### Tracks

| Track | Thread | Project | Scope | Phase | State | Depends on | PRs and ready commit | Last line |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

- Depends on: Tracks of this run, or `<sibling-run>/<track>` for a Track of
  a Sibling Orchestrator. Each sibling dependency is also an agreement in its
  Siblings row.
- Thread: for a Remote Track, `run <run>`; every line to and from it goes
  through the relay.

States, in order: `proposed`, `spawned`, `shaping`, `shaped`, `delivering`,
`in_review`, `ready`, `gated`, `landed`, `shipped`, `verified`, `settled`.
A requirements Track stays `shaping` through its grill and compile; its
Rounds rows carry the detail. It is `shaped` on `requirements done`.
Side states: `stalled` (no start, no line, or an ended turn with a step that
can move), `parked` (human hold),
`blocked_access`, `superseded`.

### Rounds

| Track | Round | File | Altitude | Posted | State |
| --- | --- | --- | --- | --- | --- |

One row per escalated round by [the Grill Desk](grill-desk.md); an escalated
question outside a grill is a one-question round. States, in order: `open`,
`classifying`, `asked`, `relayed`. A row that is not `relayed` is open work:
its Track waits on the Orchestrator, or on the `decision` items of the row.

### Siblings

| Run | Thread | Overlap | Agreements | Last message |
| --- | --- | --- | --- | --- |

- Run: the sibling's Ledger Run. Thread: its Orchestrator thread link.
- Overlap: what both runs touch, by the overlap rule of the skill.
- Agreements: `A1`, `A2`, … per row, never reused, each with its state
  `proposed` or `agreed` and its text in this form:
  `<run>/<track> <merges | deploys <target>> after <run>/<track> <landed | shipped | verified>`.
  An agreement is `agreed` when both Orchestrators sent the same text. It
  changes only through a new agreement that both send.
- Last message: send time, `in` or `out`, kind and one line of the newest
  line between the two runs. Write it before an `out` line is sent.

**Agreement check.** Merge and Ship run it before a merge or a deploy. An
`agreed` agreement holds when the named Track is at or past the named state:
for an own Track by the Tracks table, for a sibling Track by the newest
`status` line from that sibling, by send time. Work whose agreement does not
hold waits; all other work moves.

### Needs You

| Id | Kind | Line | Track | Opened |
| --- | --- | --- | --- | --- |

- Id: `N1`, `N2`, …; never reused.
- Kind: `gate` | `access` | `out-of-bounds` | `decision` (a human-owned
  grill question, by [the Grill Desk](grill-desk.md)).
- Line: one quotable sentence that names the item and the answer expected.

An answered item moves to Decisions with the human's words.

### Decisions

One entry per Autonomous Decision or human answer: time, question, answer,
evidence, `in-bounds` or `out-of-bounds`, Track.

### Events

Append-only, one line per gate exit:

`<time> <gate> <exit> — <Track or scope>; send time <time>; next: <route>`

The `next` route is advisory; the router recomputes it.
