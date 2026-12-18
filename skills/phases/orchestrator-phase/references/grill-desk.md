# Grill Desk

The **Grill Desk** is how the Orchestrator owns every question its Tracks
raise. A Track never asks the human: `$on-question` escalates each question to
the Orchestrator, which answers it or asks the human in one digest, then
relays every answer back. The [answer gate](../phases/answer.md) runs the
desk; this file holds its rules. When the Charter sets the desk `off`, Tracks
ask the human in their own threads and this file does not apply.

## Desk File

`.orchestrator/<run>/grill.md`, beside the Charter. Tracks read it by path.

- **Sources.** The decision sources the Charter names, such as a closed Finder
  grill status or an accepted specification.
- **Amendments.** `A1`, `A2`, … never reused. Each row: id, the source decision
  it changes or clarifies, the new decision, the human's words. Tracks import
  every row as answered. Write a row before the relay that cites it.
- **Seam owners.** One row per shared seam (a module, port, record, table,
  schema or primitive that two or more Tracks use): seam, owner Track,
  consumers. Read it before any answer that places a seam; write the row with
  the first such answer.
- **Answers.** Append-only, one line per answered question:
  `<Track> R<N> <question id> — <answer> — <human | Orchestrator> — <basis>`.

A Track's round lives in its round file, `<topic>-rounds/r<N>.md`, by the
`requirements-grill` round file contract.

## Classes

Every question of an open round gets one class:

- `derived`: a Source, an Amendment or an earlier Answer fixes it. Cite it.
- `safe`: open, but the recommendation is reversible, cheap, and fits every
  Source and every sibling Track.
- `depends`: another Track owns the contract. Answer "follows <Track>
  <question>" and send the need to the owning Track.
- `conflict`: the recommendation contradicts a Source, an Amendment, or a
  sibling Track's answer. Settle it by a consistency call, or as `judgement`
  when a Source must change.
- `judgement`: a real choice: product behaviour, client-facing effect, money,
  security, a Source change, or a weak recommendation.

**Owner.** A `judgement` question at an Altitude the Charter's Human
altitudes name, and a `conflict` that changes a Source, belong to the human.
Every other question is the Orchestrator's: after the fit check it settles as
an Autonomous Decision, or by the `on-question` action of the Orchestrator's
own Decorator Skill when its run carries one.

## Fit Check

Before each Orchestrator answer, check it against every sibling Track: one
owner per seam, one name per concept, one primitive per job (one scheduler,
one store, one model seam), and matching contract shapes on both sides of
each dependency. A mismatch becomes a **consistency call**: one answer, sent
to every Track it touches, written in Answers.

## Workers

Run one read-only Worker per cluster: Tracks that `Depends on` joins. Its
brief names the round files, `grill.md`, the Charter and this file, never the
Orchestrator's conversation. It returns, for each question: class, basis,
recommended answer, and every overlap with another Track's question. It
writes no thread.

## Decision Items

A human-owned question becomes one `decision` Needs-you item. A topic that
several Tracks ask becomes one item. Write each for a reader who has not seen
the round:

- **Today:** what exists now.
- **Decided:** what the Sources, Amendments and Answers already fix.
- **Question.**
- **Options:** each choice and what it causes.
- **Recommendation:** the choice, with a one-line reason.

## Relay

A round is ready to relay when every question has an Answer. Send the Track
one reply: answers by question id ("all A except 7: …"), the consistency calls
that touch it, and the new Amendment ids to import. An answer from the human
that changes a Source becomes an Amendment first.

## Closure

A Track's confirmation request is a one-question round. The Orchestrator
confirms and closes when every question at a human Altitude of that grill was
answered by the human. Otherwise the confirmation is a `decision` item.

## Fold

Amendments live in `grill.md` while the run is open. Settle sends the fold to
an open requirements Track as a cross-Track need: its next code PR writes
each Amendment into its Source.
