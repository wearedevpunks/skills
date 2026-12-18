# Write Tickets

Write Tickets sends each classified finding to its backlog through
`$write-backlog` and reads it back. `$write-backlog` is the only path to a
ticket. A Harness ticket from a project other than the Harness project
carries identifiers only: the project's quotes and domain text stay in its
run dir.

## Guard

A Findings Record row has no ticket that reads back with its source key.

## Inputs

- the Mining Record and the Findings Record
- the Destinations section of `SKILL.md`: which source project is the
  Harness project
- [`scripts/harness-ticket.mjs`](../scripts/harness-ticket.mjs): the
  identifiers-only Harness ticket
- the installed `$write-backlog`: its Bug intake and Fog intake branches and
  the Bug issue template
- [run state](../references/run-state.md): the evidence citation format

## Steps

For each row without a ticket readback, in Findings Record order:

1. **Content.** A `harness` row whose source project is not the Harness
   project takes `content: identifiers`; every other row takes
   `content: evidence`. For `identifiers`, pipe one JSON object to
   `node <skill>/scripts/harness-ticket.mjs`: `kind`, `sourceKey` and
   `criteria` from the row; `skill`, `step`, `pattern`, `runs` and
   `decisions` (decision ids) from the Mining Record finding; `observedAt`,
   the retro's start time. It prints `{ "title", "body" }`, the whole ticket.
   A non-zero exit names the field that is not an identifier: correct that
   field from the records and run it again, or exit `blocked` when the
   records hold no identifier for it. Done when the row records its
   `content`, and each `identifiers` row has the script's title and body.
2. **Bug, `evidence`.** Send `$write-backlog` Bug intake for one Bug to the row's
   destination: Ticket Source `Retrospective Run`, the row's source key, and
   every Bug issue template section. `Signal` is the finding statement;
   `Evidence` lists each cited evidence item; `Expected` and `Reproduction`
   come from the evidence, or `unknown`; `Links` names the source runs.
3. **Fog, `evidence`.** Send `$write-backlog` Fog intake for one Fog to the row's
   destination, with the intake lens `Functional`, or `Business` when the
   decision is about product outcomes or users. The body states the decision
   that people must make, the options that the evidence supports, the
   escalation item with its evidence, and each cited evidence item. It ends
   with a `Source` section:
   - Ticket Source: Retrospective Run
   - Source key: the row's source key
   - Observed at: the retro's start time
4. **Identifiers.** Send each `identifiers` row through the Bug or Fog
   intake of its kind, with the script's title and body as the whole ticket,
   unchanged.
5. **Readback.** Write the stable provider ID and URL into the row's
   `ticket`. A retry of the same source key reads back the existing ticket
   and writes nothing new.

Done when every row holds a ticket that reads back with its kind and its
source key, and with its cited evidence (`evidence`) or exactly the script's
body (`identifiers`).

## Declared Exits

- `done`: every row holds its read-back ticket.
- `blocked`: a `write-backlog` write fails, a destination denies access, or
  an `identifiers` row has no identifier for a field; the record names it, and the rows already written keep their tickets.
- `human_steering_required`: `$write-backlog` returns an ambiguity that it
  leaves to a human (several matching tickets, or a conflicting
  destination); the record holds its candidates and the decision needed.

Write the [Retro Handoff](../references/run-state.md#retro-handoff) with
`phase: write-tickets` and every ticket in `tickets`, then re-enter the
router.
