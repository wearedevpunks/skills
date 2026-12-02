# Blind Mode

Blind mode records how the code works today, free of the change a caller
wants. The coordinator writes the research questions first; researchers that
never see the ticket answer them with `file:line` references. The caller then
compares those facts with its ticket.

- **Ticket**: every text that states a wanted change or a reported symptom: a
  backlog ticket or Bug, grill decisions, a spec, a plan, or the caller's goal.
- **Coordinator**: the agent that holds the ticket. It writes the questions and
  checks the report; it writes no findings.
- **Blind side**: every lane and the consolidator. Each receives only the
  question set, the repository path, its revision, and (consolidator only) the
  report path.

Report path, readonly lanes and the persisted report follow
[DURABLE-REPORT.md](DURABLE-REPORT.md); this file replaces **Split Cleanly** and
**Prompt Minimally** for the run.

## Steps

1. **Write the question set.** Number the questions `B1`, `B2`, … Each asks
   how one code area works today: entrypoints, call paths, state, data shapes,
   configuration, error handling, tests. Name each area by path, symbol,
   command, or route. Write neutral questions: "How does `X` handle `Y`?",
   "Where is `Z` written?". A neutral question carries no symptom, wanted
   change, expected answer, cause guess, or ticket phrase. Choose a report slug
   that names the code area. Write the revision (commit SHA) and the questions
   to the report's `## Questions` section before any lane starts.

   **Complete when:** every question names its code area, a side-by-side read
   with the ticket finds no shared phrase other than code-area names, no
   symptom, and no wanted change, and the question set is on disk.

2. **Dispatch blind lanes.** Start 1–4 fresh readonly lanes: new subagents or
   threads whose context holds no ticket. A fork of the coordinator inherits
   the ticket and is not blind. Give each lane its question IDs, the repository
   path, the revision, and this output rule: record only how the code works
   today; cite each claim with `file:line` at the revision; mark a question
   that the code does not answer as `not found` with the places searched; give
   facts only, with no judgment, cause, fix, or recommendation. When no fresh
   context is available, return `blind-unavailable` to the caller and stop.

   **Complete when:** each question has exactly one lane.

3. **Consolidate on the blind side.** One fresh blind consolidator, or the
   only lane, reads the question set and the lane outputs. It opens each kept
   `file:line` reference at the revision, settles lane conflicts by reading
   the source, and records a conflict it cannot settle with both references.
   It writes `## Findings` under the questions: per question ID, the facts
   with their `file:line` references, then the `not found` items.

   **Complete when:** every question ID has facts or `not found`, and every
   kept claim carries a `file:line` reference that resolves at the revision.

4. **Check for leaks.** The coordinator reads the report beside the ticket.
   The report holds only questions, facts, references and `not found` items.
   A ticket phrase, symptom statement, wanted change, cause, or recommendation
   is a leak: rewrite the question that let it in, discard the findings, and
   repeat steps 2–3 with fresh lanes.

   **Complete when:** the leak check passes and the coordinator returns the
   report path, the revision, and the leak-check result to the caller.
