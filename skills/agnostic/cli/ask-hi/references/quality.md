# Quality family

This family reviews, debugs, hunts bugs, resolves debt, audits tests and architecture, researches, prototypes, and secures. Review is one script-driven pass: `$review-phase` prepares the change with `scripts/review.mjs`, one fresh reviewer subagent finds and verifies its own findings, and `retain` commits one Pass Report. The reviewer brief carries the whole lens, so no separate lens skill loads. Findings carry a `return_route` that `$delivery-phase` consumes. Bugs and runtime failures go through `$debugging-phase`: a Bug ticket is triaged first, then takes one route; its fix path reproduces with `$verify-behavior` and proves causes with `$debug-agent`. Debt runs as a human-started phase pair.

- `$review-phase` → `review.mjs prepare` → reviewer subagent → `review.mjs retain` → Pass Report `route` → `$delivery-phase`
- `$debugging-phase` (Bug) → triage (blind `$parallel-research`, State Inventory, linked work) → close | answer | escalate (Fog) | fix → ship
- `$debugging-phase` fix path → `$verify-behavior` (reproduce) → `$debug-agent` → fix → rerun
- `$retro-phase` (run | batch) → mine → classify (shared escalation criteria) → write-tickets (Bug | Fog via `$write-backlog`)
- `$resolve-debt-phase` → `$requirements-phase` → human → `$delivery-phase` → `$resolve-debt-phase`

## `$review-phase`
Explicit-only; Pack `planning`. One Full Code Review Pass of a committed Git change (delivery `base..HEAD`, or a standalone commit or `base..head` range): one fresh reviewer subagent, one Pass Report and one return route.
- **Use when:** delivery reaches review, or a human asks to review a commit, branch range or PR range. **Not for:** uncommitted work; repair, debugging, debt capture, docs or closeout, which `$delivery-phase` owns.
- **Steps:** `scripts/review.mjs` does every mechanical part; each subcommand prints one JSON line. 1 `status --goal <delivery-dir>` → `next` (`prepare|review|retain|done`), `run_dir`, `pass_count`, `blocker` (delivery entry). 2 `prepare --goal --base [--spec <folder>] [--accepted-risk <kind>:<evidence>] [--human-direction <evidence>]` or `prepare --standalone <commit|base..head> [--spec]` → `run_id`, `run_dir`, `ordinal`; enforces the pass budget; a non-null `blocker` stops the pass. 3 One fresh reviewer subagent (`references/reviewer.md`; never a fork, inherits no parent context) finds and verifies at most 5 P0–P2 findings, each with a traced `failure_scenario`. 4 `retain --run-dir --subagent-tokens <n>` validates the findings, derives the route, writes and commits the `pass-report-v2` Pass Report, removes the run dir → `pass_report`, `run_id`, `commit`, `route`, `findings`. 5 Present findings with `$show-me`; return `pass_report`, `run_id`, `route.primary`, `route.secondary_debt`.
- **Calls:** `scripts/review.mjs`, one fresh reviewer subagent, `$show-me`. **Called by:** `$delivery-phase` (Full delivery); human for other modes and standalone; `$finder-phase` and `$debugging-phase` hand the human the exact `$review-phase <commit-or-range>` invocation.
- **Writes:** run dir `$TMPDIR/hi-review/<run-id>/` (removed by `retain`); one Pass Report `.devpunks/delivery/<goal>/reviews/pass-<n>.json`, or `.devpunks/delivery/standalone/reviews/<base>-<head>-<run>.json` for standalone, committed alone by `retain`.
- **Stops / gates:** delivery pass budget from `pass_count` (valid Pass Reports): one pass by default; a second only with `--accepted-risk` (`architecture`, `security`, `public_contract`, `runtime_topology`, `accepted_scope`); more only with `--human-direction`. Route precedence `human_steering_required > debugging > implementation > debt_follow_up > docs_ingest`, no findings → `closeout` (`references/routing.md`). Inside AFK `$delivery-phase`, a `human_steering_required` route and `review_budget_exhausted` are out-of-bounds [Autonomous Decisions](../../delivery-phase/SKILL.md#afk) and the run continues; `--human-direction` quotes only words the human already wrote, so delivery asks for none. Opens no repair; a caller resumes `$delivery-phase` itself.
- **Source:** `.agents/skills/review-phase/SKILL.md`, `references/{reviewer,routing}.md`, `scripts/{review,review-contract}.mjs`

## `$debugging-phase`
Model-invoked; Pack `debug`. Graph-based phase: Bug triage, then one route; runtime-evidence fix path for Bugs, standalone symptoms and scoped callers.
- **Use when:** a Bug ticket or Bug Run; broken behavior, failing smoke checks, logs, recordings; inside delivery: an `$implement-spec` verify mismatch, an `$update-verification-skill` `product-failure`, or a review finding with `return_route: debugging`. **Not for:** planning, requirements or design; a proven cause that needs only implementation (`$implement-spec`); static review (`$review-phase`).
- **Entries:** Bug entry (a Bug ticket; triage first; every ticket change through `$write-backlog`); standalone (no ticket; fix path; ends with the `$review-phase` command); scoped entry (`$delivery-phase` or `$review-phase`; fix path in the caller's scope; no triage, no ticket, no pull request; returns the Debugging Result).
- **Steps:** `phases/router.md`, first match; each gate writes its record and re-enters. triage: blind `$parallel-research` over the Bug's scope, the State Inventory sweep (`$model-checking`, top Lead modelled), linked work (open and closed issues for the same signal, open PRs that may fix it, merged PRs that may cause it) linked on the ticket, then one route: `close` (duplicate, covered, not occurring) | `question` (answer and close) | `fix` | `product_decision` (`references/escalation-criteria.md`). close / answer / escalate (one Fog through `$write-backlog` Fog intake, Bug linked and closed; the exit report names the Fog). Fix path: reproduce (`$verify-behavior` reproduce, or the State Bug path: Model, Check, Prove, Show; a Counterexample is the reproduction) → diagnose (`$debug-agent` 3-5 hypotheses, cheapest Verification Tier first, `$show-me` the matrix, escalation criteria on the cause) → fix (smallest patch, rerun, property with a Sensitivity Proof, State Bug: Model Runner `compare` bug ↔ fix + Pinned Replay, fix Model and `<flow>.leads.md` committed) → ship (Bug entry: `$pr`; without a merge, hand over the `$review-phase` command and stop `complete`; a Decorator Skill at `after-gate ship` may merge; once merged, verify on the Environment Target and close the Bug).
- **Calls:** `$parallel-research` (blind), `$model-checking`, `$write-backlog`, `$verify-behavior`, `$debug-agent`, `$show-me`, `$pr`. **Called by:** human; a Bug Run; `$delivery-phase` (`phases/debug.md`), `$implement-spec`; `$review-phase` routes `debugging` to its caller.
- **Writes:** run dir `.devpunks/delivery/<bug key>/` (Bug entry) or `.devpunks/debugging/<slug>/` (standalone): `triage.md`, `evidence.md`, `models/`, `handoff.md` (Debugging Handoff: `entry, bug, gate, phase, outcome, route, pull_request, next_action, blocker, autonomous_decisions`; `outcome: done` is a run's done signal); scoped entry writes no file. Ticket writes only through `$write-backlog`.
- **Stops / gates:** outcomes `done` (Bug route finished, readback matches), `fixed`, `returned` (scoped), `blocked`, `human_steering_required` (standalone bound or escalation). Inside AFK `$delivery-phase`, `human_steering_required` means missing access only; an exceeded bound or another blocker is an Autonomous Decision. Readonly fan-out only before a proven cause.
- **Source:** `.agents/skills/debugging-phase/SKILL.md`, `phases/router.md`, `phases/{triage,close,answer,escalate,reproduce,diagnose,fix,ship}.md`, `references/{run-state,escalation-criteria,state-inventory,state-bug}.md`, `graph.json`

## `$debug-agent`
Model-invoked; Pack `debug`. Hypothesis-driven debugging with NDJSON runtime logs until cited log lines prove the root cause.
- **Use when:** a bug report or unexpected behavior; `$debugging-phase` step 4. **Not for:** fixes from code reading alone.
- **Steps:** 0 `npx debug-agent --daemon` → `{sessionId, port, endpoint, logPath}`; stop if it fails. 1 Write 3-5 hypotheses. 2 Instrument 1-10 logs in `#region debug log` / `#endregion` (JS/TS fetch to endpoint; others append to `logPath`). 3 `DELETE` the session log before each run. 4 Reproduce on the agreed path. 5 Mark each hypothesis CONFIRMED / REJECTED / INCONCLUSIVE with cited lines. 6 Fix only with log proof. 7 Verify before/after; on success + user confirmation remove region blocks, grep for zero markers, check `git diff`. Done when post-fix logs prove success and instrumentation is gone. Inside AFK `$delivery-phase`, the agent runs the reproduction and the verification itself and asks nothing; a logging server that fails to start returns to the caller as the exact blocker. Inside AFK `$delivery-phase`, `$debugging-phase` replaces the user parts of steps 4 and 7: it runs the reproduction itself and takes the post-fix log proof as the confirmation.
- **Calls:** none. **Called by:** `$debugging-phase`.
- **Writes:** temporary instrumentation in source; `/tmp/debug-agent/debug-<sessionId>.log`.
- **Stops / gates:** no `setTimeout`/`sleep` fixes; secrets never logged; other sessions' logs untouched; rejected-hypothesis code reverted.
- **Source:** `.agents/skills/debug-agent/SKILL.md`

## `$retro-phase`
Model-invoked; Pack `debug`. Graph-based phase: mines finished work for findings and writes each one as a Bug or a Fog ticket. Tickets are its only output.
- **Use when:** a Retrospective Run, a batch retrospective over recent runs, or a retro of a named run or session whose findings go to the backlog. **Not for:** editing a skill, `AGENTS.md`, `CLAUDE.md`, Codebase Rule or source file; such a change becomes a ticket. A retro whose findings stay in the session is `$retro`.
- **Entries:** run entry (one run that the retro's caller names, with its ledger signals, or a run or session transcript that a human names; each signal is explained); batch entry (the runs since the last batch, their saved transcripts and the panel's gate and Agent-question answers; only patterns that repeat in two or more sources become findings). Both skip each source run that a retro-sourced ticket started.
- **Steps:** `phases/router.md`, first match; each gate writes its record and re-enters. mine: read or exclude each source, trace each ledger signal to its cause, list each human correction, apply the `$retro` categories → Mining Record findings with cited evidence (no finding → `done`). classify: the shared `$debugging-phase` escalation criteria decide Bug (`Fix 1-4` all hold) or Fog (`Escalate <n>`); a Harness finding goes to the Harness Intelligence backlog, every other finding to the project's backlog; source key `retro:<goal>:<id>`. write-tickets: `$write-backlog` Bug or Fog intake with Ticket Source `Retrospective Run`, then readback; a retry of a source key reads back the existing ticket.
- **Calls:** `$retro` (candidate categories only), `$write-backlog`. **Called by:** human; a run that names it. A project batch reads memory inputs, Run Threads and precedents only through the Decorator Skill that fills `on-run-threads`, `on-memory-inputs`, `on-map-proposals`, `on-precedent-candidates` and `on-precedent-proposal`; Harness tickets go to `wearedevpunks/harness-intelligence`.
- **Writes:** run dir `.devpunks/delivery/<goal>/` (goal `retro-<source run id>`, `retro-<slug>` or `retro-batch-<YYYY-MM-DD>`), not committed: `mining.md`, `findings.md`, `handoff.md` (Retro Handoff: `entry, goal, gate, phase, outcome, tickets, next_action, blocker`; `outcome: done` is the done signal, `tickets: none` when there was no finding). Tickets only through `$write-backlog`.
- **Stops / gates:** outcomes `done`, `blocked` (a source cannot be read, or a write or destination fails), `human_steering_required` (an ambiguity that `$write-backlog` leaves to a human). A retro never reviews a retro.
- **Source:** `.agents/skills/retro-phase/SKILL.md`, `phases/router.md`, `phases/{mine,classify,write-tickets}.md`, `references/run-state.md`, `graph.json`

## `$resolve-debt-phase`
Explicit-only; Pack `planning`. Takes one tech-debt item from validation through a resolution spec and a manual delivery handoff to closeout.
- **Use when:** one debt file `<wiki-root>/content/docs/project/tech-debt/<domain>/<spec>/<debt-slug>.md`. **Not for:** debt registers or campaigns; feature work without a debt file (`$requirements-phase`).
- **Steps:** 1 Locate exactly one file. 2 Read status, domain, spec, backlog mirror, evidence, proposed fix. 3 `draft`: readonly validation (optional `$parallel-research`), cited synthesis, ask accept | delete | more research. `accepted`: route the debt through `$requirements-phase` for a retained architecture/spec pair and backlog projection; present a delivery brief; tell the user to invoke `$delivery-phase`; stop. `resolved`: report links. 4 On re-invocation after delivery: set `resolved`, link spec and notes, record validation, sync the backlog mirror.
- **Calls:** `$parallel-research`, `$requirements-phase`. **Called by:** human.
- **Writes:** debt file status and links; backlog mirror sync; the resolution pair comes from `$requirements-phase`.
- **Stops / gates:** several implied files or unclear status → ask; never loads `$delivery-phase`; new residual debt only when distinct.
- **Source:** `.agents/skills/resolve-debt-phase/SKILL.md`

## `$make-tsuite`
Model-invoked; Pack `quality`. Audits a test portfolio, or implements test-only suite changes, with production behavior unchanged.
- **Use when:** suite evaluation, redundant-test removal, reorganization, added coverage. **Not for:** production behavior changes, which go through `$tdd`.
- **Steps:** 1 Classify every path/hunk as test-scoped; ambiguity blocks. 2 Mode Audit or Implement; done when mode + writable scope are named. 3 Authority per package: owner, seam, execution path, rule, gate. 4 Semantic lock: fingerprint each case (capability, seam, actor, setup, result, side effect) before ↔ after. 5 Audit: disposition `retain | strengthen | move | merge | remove` with removal proof. 6 Implement: lowest honest tier, one vertical slice per invariant, full diff inspection. 7 Report facts vs recommendations.
- **Calls:** `$tdd`. **Called by:** human.
- **Writes:** test files only.
- **Stops / gates:** production-reachable content is immutable; a product defect stays a failing test + a separate production requirement; a new required-gate RED needs authorization and quarantine.
- **Source:** `.agents/skills/make-tsuite/SKILL.md`, `references/{audit-portfolio,implement-suite,route-api-design,user-journey-design}.md`

## `$improve-codebase-architecture`
Model-invoked; Pack `research`. Finds module-deepening, seam, testability and AI-navigability opportunities with `$codebase-design` vocabulary.
- **Use when:** architecture discovery or refactor-opportunity requests; deeper redesign after review architecture findings. **Not for:** review of a frozen diff, which `$review-phase` runs.
- **Steps:** 1 Read the glossary in the grill status. 2 Explore (optional readonly subagents); note friction. 3 Present candidates: cluster, coupling, dependency category, test impact. 4 User picks one. 5 Frame constraints and a sketch. 6 3-4 parallel design subagents (minimal, flexible, common-caller, ports & adapters); opinionated recommendation. 7 User picks an interface. 8 Handoff.
- **Calls:** `$codebase-design`; `$grilling` to stress-test a chosen candidate; term changes → `$requirements-grill`. **Called by:** human.
- **Writes:** a refactor RFC at the user's destination, or `gh issue create` from the REFERENCE.md template.
- **Stops / gates:** HITL at candidate and interface choice.
- **Source:** `.agents/skills/improve-codebase-architecture/SKILL.md`, `REFERENCE.md`

## `$parallel-research`
Model-invoked; Pack `research`. Readonly parallel subagent fan-out with one durable consolidated report.
- **Use when:** readonly work splits into independent questions. **Not for:** code or test writes, coupled debugging, one quick question.
- **Steps:** 1 Confirm readonly, splittable, blocking step kept local. 2 2-4 lanes, one ask each, no overlap. 3 Minimal prompts: raw artifacts, primary sources, no leaked answer. 4 Run in parallel; keep working locally. 5 Synthesize evidence over votes; trace every claim. 6 One writer persists the report. Done when the report exists at the wiki path.
- **Calls:** readonly subagents. **Called by:** `$create-plan`, `$create-spec` (gap route), `$debugging-phase`, `$resolve-debt-phase`, `$finder-phase` (research gate); `$wayfinder` recommends it.
- **Writes:** `<wiki-root>/content/docs/project/research/<slug>-research-report.md`.
- **Stops / gates:** lanes never write; the report never chooses product direction; `$docs-ingest-phase` may curate it later.
- **Source:** `.agents/skills/parallel-research/SKILL.md`, `DURABLE-REPORT.md`

## `$prototype`
Model-invoked; Pack `research`. Throwaway code that answers one design question.
- **Use when:** `$prototype-phase` or a `$requirements-grill` Wayfinder route needs a throwaway artifact. **Not for:** production code; human-verdict tracking, which `$prototype-phase` owns.
- **Steps:** 1 Branch: logic → `LOGIC.md` (one self-contained HTML, pure module, free-play + guided tabs); UI → `UI.md` (3-5 radical variants via `?variant=`, floating switcher, stubbed mutations). 2 Throwaway, one-command run, no persistence, no polish or tests. 3 Commit to `prototype/<slug>`, push, verify the remote ref, link from the issue. Done when run instruction, branch, SHA, artifact path, remote ref and open question are returned.
- **Calls:** none. **Called by:** `$prototype-phase`, `$requirements-grill` (Wayfinder route), `$write-backlog` (Fog support).
- **Writes:** branch `prototype/<slug>`; the caller writes `PROTOTYPE-VERDICT.md`.
- **Stops / gates:** prototype code never merges unchanged; no real DB writes.
- **Source:** `.agents/skills/prototype/SKILL.md`, `LOGIC.md`, `UI.md`

## `$security-best-practices`
Model-invoked; Pack `security`. Language- and framework-specific secure-by-default guidance, passive detection, or a security report.
- **Use when:** an explicit security request for Python, JS/TS or Go. **Not for:** general review (`$review-phase`) or debugging (`$debugging-phase`); CI/CD audits (`$audit-cicd-security`).
- **Steps:** 1 Identify every language and framework. 2 Load each matching `references/<lang>-<framework>-*-security.md` + `<lang>-general-*`. 3 Mode: write secure code, passively flag criticals, or report on request. 4 Report: exec summary, severity sections, numeric IDs, line numbers. 5 Fix one finding at a time after the user agrees.
- **Calls:** none. **Called by:** human; `$architect-pipeline` routes app security here.
- **Writes:** `security_best_practices_report.md` or a user-given path.
- **Stops / gates:** every finding cites evidence; documented overrides and dev-only TLS stay unflagged; HSTS is recommended only with care.
- **Source:** `.agents/skills/security-best-practices/SKILL.md`, `references/*-security.md`

## `$audit-cicd-security`
Model-invoked; Pack `security`. Readonly CI/CD security audit; fixes only after explicit approval.
- **Use when:** an explicit pipeline security review: fork/MR privilege flow, deploy/publish gates, caches/artifacts, runners, credentials, supply chain. **Not for:** pipeline design, which `$architect-pipeline` owns.
- **Steps:** 1 Readonly: no edits, runs, secret reads, deploys or settings changes; contributor code never executes. 2 Discover all CI files, includes, actions, scripts; unavailable remotes → `unknown`. 3 Threat model: forks attacker-controlled; caches/artifacts are no trust boundary; poisoning confirmed only when a lower-trust writer and an unverifying higher-trust consumer share an object. 4 Provider refs (GitHub Actions, GitLab, Azure, Bitbucket, Buildkite, CircleCI, Jenkins, Tekton, Argo). 5 Output.
- **Calls:** none. **Called by:** human; `$architect-pipeline`.
- **Writes:** response report (verdict `SAFE AGAINST THIS THREAT MODEL | CONDITIONALLY SAFE | UNSAFE`, inventory, file:line findings, cache/artifact matrix, credential trace, patch proposals); patches only after approval.
- **Stops / gates:** `unknown` stays unknown; validation uses non-executing parsers only.
- **Source:** `.agents/skills/audit-cicd-security/SKILL.md`

## `$architect-pipeline`
Model-invoked; Pack `security`. Designs provider-neutral CI/CD pipelines and implements the smallest coherent config + docs change.
- **Use when:** pipeline stages, triggers, artifacts, release identity, retry/recovery, deployment gates, promotion. **Not for:** audits (`$audit-cicd-security`), app security (`$security-best-practices`), data/ML/general automation pipelines.
- **Steps:** each with an explicit done-when: 1 Contract: mode, surfaces, external-action boundary. 2 Discover the repo without running contributor scripts. 3 Stage graph + trust per stage (`references/security-by-design.md`; `references/infrastructure-deployment.md` for infra). 4 Design brief, release-identity decisions, agreement on critical choices. 5 Minimal coherent config. 6 Static checks, diff review, report.
- **Calls:** routes to `$audit-cicd-security`, `$security-best-practices`, IaC skills. **Called by:** human; Pulumi skills route pipeline work here.
- **Writes:** CI/CD config and its docs only.
- **Stops / gates:** production code, tests, manifests, lockfiles and build scripts stay untouched; every external action (publish, deploy, settings, secrets) needs separate authorization.
- **Source:** `.agents/skills/architect-pipeline/SKILL.md`, `references/security-by-design.md`, `references/infrastructure-deployment.md`
