# Bug Intake

Write exactly one Bug ticket for one Ticket Source event. A Ticket Source is a
human, a Retrospective Run, an alert, or the Observability Sweep. Bug intake is
blind: the [Bug issue template](../assets/templates/bug-issue.md) is the only
guardrail at creation. The Bug Run's triage judges whether the Bug is real, a
duplicate, part of something larger, or a Fog.

## Input

- the Ticket Source kind and its source key: the stable identity of the source
  event, such as an alert delivery ID or a Retrospective Run finding
- the title and every template section; `unknown` fills a section the source
  cannot supply
- the Product Area, only when the Ticket Source names it

A missing source key, title, or template section returns the gap and zero
writes.

## Identity

The source key replaces the durable wiki identity of
[issue reconciliation](issue-reconciliation.md). Search the destination for
Bugs whose `Source` section carries the same source key:

- zero matches: create the Bug
- one match: classify it `unchanged`; a retry of the same source event writes
  nothing
- more matches: return them and zero writes

Similar title, signal, or evidence never selects a match. Grouping belongs to
triage.

## Representation

A Bug carries the `Bug` kind, the template body, and the source key. It is
lateral, like Fog: no hierarchy parent, no `V*` milestone, no blockers, and no
assignee unless the Ticket Source names one. It takes the provider's default
open status, because an open Bug ticket starts a Bug Run.

Initialization may install this template as the provider's native Bug issue
template after a structural preview, so a human Ticket Source fills the same
sections in the provider interface.

## Readback

Exact readback proves the stable provider ID and URL, the `Bug` kind, every
template heading in order, the source key, the open status, and the absence of
a parent and milestone.

## Triage Writeback

Triage results come back through `write-backlog` as structural changes on the
exact Bug: duplicate closure and links to other tickets use issue
reconciliation; Fog conversion uses [Fog intake](fog-intake.md).
