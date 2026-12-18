---
name: on-question
description: Settle a pending user question by run mode, with an escalation to the Orchestrator (Orchestrated Track), the Decorator Skill's action, an Autonomous Decision (local AFK) or a chat ask (HITL). Use when any skill reaches a question for the user.
---

# OnQuestion

The one contract for every pending user question. The calling skill keeps its
route authority; this skill picks the action. Select the run mode, first match
wins:

1. **Orchestrated**: the run is a Track of an `$orchestrator-phase` run (its
   brief names an Orchestrator thread) whose Charter keeps the Grill desk
   `on`. Run the [escalate action](#escalate).
2. **Decorated**: the run carries a Decorator Skill (its handoff or arguments
   name one). Run the [decorated action](#decorated).
3. **Local AFK**: an AFK skill runs the question (such as `delivery-phase` and
   every step it runs), or the human started the run AFK. Run the
   [local AFK action](#local-afk).
4. **HITL**: every other run. Run the [HITL action](#hitl).

Completion: the question has an answer the calling skill can act on, or it
waits in the batch or chat thread the selected action names.

## Escalate

Send the question to the Orchestrator thread and wait in this thread for its
answer, as HITL waits for a reply. A `requirements-grill` round goes as one
round file by its
[Orchestrated Track](../requirements-grill/SKILL.md#orchestrated-track) map.
Any other question goes as one line: the question, the recommended answer and
its evidence. The Orchestrator picks the path by its Grill Desk: its own
Autonomous Decision, its own Decorator Skill's action, or the human. Use no
question tool.

## HITL

Ask the human in plain chat text: each question with its recommended answer
and the evidence for it. Wait for the reply. Use no question tool
(`AskUserQuestion`, `request_user_input` or similar).

## Local AFK

Starting an AFK run grants it authority to decide. Settle each question as an
**Autonomous Decision**:

1. Choose the recommended answer from current artifacts and evidence.
2. Mark it **out-of-bounds** when it changes accepted requirements or scope,
   weakens a gate, substantially redesigns implementation, or replaces a
   decision the calling skill reserves for the human. Mark every other
   decision in-bounds.
3. Record the question, the answer, the evidence and the mark under the ID
   `AD-<goal>-<n>` in the run's decisions file, by the
   [decision record rules](references/decision-records.md). Where
   the calling skill records decisions, write the ID, the mark and a
   one-line summary.
4. For an out-of-bounds decision, post one thread message at once that opens
   with `⚠️ AUTONOMOUS DECISION OUTSIDE ACCEPTED BOUNDS` and states the
   question, the answer, the evidence and how to reverse it.
5. Continue.

This action outranks any inner skill that would ask, wait or stop. Missing
access that no decision can grant, such as credentials, permissions or an
unreachable provider, takes the calling skill's stop path.

## Decorated

A Decorator Skill's `on-question` attachment answers. The decorator owns the
action and its tools; an Autonomous Decision it takes follows the
[decision record rules](references/decision-records.md).
