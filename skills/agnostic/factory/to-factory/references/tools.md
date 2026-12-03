# Factory MCP tools

The Factory MCP has exactly four tools. A Developer reaches it through their
Tailcat Tunnel with their personal Factory MCP token; each call runs as that
Developer. No tool approves a gated run: only a human approves, in the
Factory Panel.

## `factory_list_runs`

Input: none.

Returns every live run (every run that is not `settled`, `failed` or
`canceled`) as a [Run](#run).

## `factory_start_run`

Starts a Delivery or Orchestrator Run, or a Join. A repeated call with the
same spec commit returns the run that the first call started.

| Input | Value |
| --- | --- |
| `phase` | `delivery-phase` or `orchestrator-phase`; the factory never picks it |
| `goal` | one non-empty sentence; the run's request |
| `target` | the Environment Target branch |
| `requirements.plan`, `.spec`, `.architecture` | `{ url, commit }`: an `http(s)` URL and a 7–40 character lowercase hex commit |
| `requirements.repositories` | one or more `{ repository: "<owner>/<name>", branches: [<branch>, …] }` |
| `requirements.startBranch` | the branch the Agent checks out first |
| `footprint` | `{ surfaces, domains, contracts, deployTargets }`, each an array of names |
| `owner` | optional Developer id; default: the calling Developer |
| `join` | optional run id of a live Orchestrator Run that takes the work as a new Track |

Returns one of:

- `{ _tag: "started", runId, route, panelUrl, t3Url? }`, where `route` is
  `new-run`, `join`, `sibling-orchestrator` or `remote-track-adoption`.
- `{ _tag: "refused", reason: "orchestrator_closed", nextStep }`: the Join
  target closed between the list and the Join.
- `{ _tag: "refused", reason: "repository_not_visible", nextStep }`: the
  factory GitHub App cannot see a named repository; `nextStep` names each
  one. Nothing started.

## `factory_get_run`

Input: `{ runId }`. Returns the [Run](#run), or fails with `RunNotFound`.

## `factory_cancel_run`

Input: `{ runId }`. Moves a run that has not ended to `canceled` and returns
the [Run](#run). Fails with `RunNotFound`, or with `RunActionRejected` and
reason `run_ended` when the run already ended.

## Run

| Field | Meaning |
| --- | --- |
| `id` | the run id |
| `origin._tag` | the kind: `delivery`, `orchestrator`, `bug`, `retrospective` or `scheduled` |
| `origin.requester` | the Developer who started a Delivery or Orchestrator Run |
| `origin.target` | the Environment Target (no target on a Retrospective Run) |
| `origin.requirements` | plan, spec and architecture `{ url, commit }`, repositories with branches, start branch (Delivery and Orchestrator Runs) |
| `origin.orchestration` | Orchestrator Runs: `exitCriteria`; `tracks`, each `{ scope, phase, state, dependsOn, pullRequests, remoteRunId? }`, where a `dependsOn` entry is `<track>` or `<sibling-run>/<track>`; `siblings`, each `{ runId, agreements }` |
| `origin.ticket`, `origin.retroSourced` | Bug Runs: the ticket `{ provider, id, url }` |
| `origin.scheduleId` | Scheduled Runs: the Schedule |
| `origin.sourceRunId` | Retrospective Runs: the run it reviews, absent for a batch |
| `state` | `queued`, `provisioning`, `working`, `gated`, `landing`, `verifying` or `settling` for a live run |
| `gate` | while `gated`: `approval`, `agent-question`, `agent-stalled`, `done-without-evidence` or `usage-limit` |
| `pause` | a `working` run paused by a usage limit: `{ resetAt, rechecks }` |
| `owner` | `{ _tag: "developer", developerId }` or `{ _tag: "unowned" }` |
| `goal` | the run's goal |
| `attempt` | the Factory Attempt number, from 1 |
| `footprint` | the Run Footprint: declared at start, grown from PR diffs |
| `pullRequests` | each `{ repository, number, url, state, checks: [{ name, status }], extendedFootprint }`; `extendedFootprint` is true when that PR's diff grew the footprint |
| `deploys` | each `{ target, status, at, url? }` |
| `needsYou` | open `Needs You` items, each `{ summary, at }` |
| `risk` | the Merge Danger Risk: `low`, `medium` or `high` |
| `links` | `{ panel, t3? }` |
| `vm` | `{ id, status, thread? }` |
| `createdAt`, `endedAt?`, `pickedUpAt?` | times |
