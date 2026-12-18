# Distil Precedents

Distil Precedents groups the project's precedent candidates that make the
same choice in different words, and proposes each group as a precedent
through the `on-precedent-proposal` Extension Point. It also proposes
promotion of each stable precedent. The attachment at that point checks every
rule and decides. The retro writes no precedent and activates nothing.

## Guard

A project batch whose Mining Record has no complete Precedents section: none, or
one that does not end with `exit: complete`.

## Inputs

- the Mining Record: its `Entry`, Memory section and `Findings`
- the answers of the [precedent points](#precedent-points)
- [run state](../references/run-state.md): the Precedents section

## Precedent Points

- [`on-precedent-candidates`](router.md#extension-points): its attachment
  answers with the project's candidate cases, each with its id, its choice
  and its source (human answer, kept notice or Agent decision), and the
  active precedents with their application and reversal counts.
- [`on-precedent-proposal`](router.md#extension-points) takes one proposal:
  its member cases, the decision signature (the choice, in one line that
  every member case makes) and its scope. Its attachment answers `proposed`,
  or the id of the rule that the proposal breaks.
- No attachment at `on-precedent-candidates`: record `no precedent source`
  and exit `complete`.

## Steps

Write each result into the Precedents section of the Mining Record as you
finish it. On a resume, keep each result already in the section and
continue after it.

1. **Candidates.** Fire `on-precedent-candidates` and list every candidate
   case. Keep only human-answer cases
   and kept-notice cases: an Agent's own decision never counts. Done when the
   section lists each kept case id and the count of the cases set aside.
2. **Groups.** Group the kept cases that make one choice in one scope, also
   when their wording differs; write each group's decision signature. Exact
   matches may already be active, so a group adds the near matches. Done when every kept case is in one group.
3. **Propose.** Fire `on-precedent-proposal` with scope `project` for
   each group of 3 or more cases. Record the answer: proposed, or the broken
   rule id. Send a rejected group again only with changed member cases.
   Record each smaller group as `candidate: <n> cases`. Done when every group
   is proposed, rejected with its rule id, or a candidate.
4. **Promotions.** A stable precedent is applied at least 3 times with no
   reversal. For each stable project precedent, fire `on-precedent-proposal`
   with its cases, its signature and scope `team`. For each stable team
   precedent, fire it with scope `template`. A promotion to the Baseline changes no
   Baseline: append it to the Mining Record `Findings` with the next free id,
   pattern `precedent-promotion`,
   the skill and step that the precedent decides for, and the runs of its
   cases. Record `no application count` for a precedent whose applications
   the candidates answer does not show, and propose no promotion of it. Done when every
   active precedent is stable or not, and each stable one is proposed or has
   its finding.

## Declared Exits

- `complete`: the Precedents section records every kept case, group,
  proposal answer and promotion, or `no precedent source`; it ends with
  `exit: complete`.
- `blocked`: an attachment at a precedent point reports a failure other than
  a rejected proposal; the section names it, and the proposals already sent keep their
  answers.

Write the [Retro Handoff](../references/run-state.md#retro-handoff) with
`phase: distil-precedents`, then re-enter the router.
